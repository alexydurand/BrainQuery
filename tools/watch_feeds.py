"""Opens an issue for each question that a tool's news may make outdated, or whose review_after has passed.
Usage: python -m tools.watch_feeds"""

import hashlib
import json
import re
import sys
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path
from urllib.error import HTTPError

from tools.fetch import allowed, get, to_text
from tools.issues import code_block, open_issue, report_question
from tools.validate import load_yaml

ATOM = "{http://www.w3.org/2005/Atom}"
PRERELEASE = re.compile(r"\d(a|b|rc)\d|-(alpha|beta|rc|dev|test)")
HEADING = re.compile(r"(?i)<h\d[^>]*>([\s\S]*?)</h\d>|^(\S.*)\n[-^\"~=]{3,}$", re.M)
# bug fixes put things back as documented: they do not make a question outdated
IGNORED_SECTION = re.compile(r"(bug ?)?fix(es|ed)?|doc.*|dependenc.*|contributors|under the hood|misc.*", re.I)


def parse(kind: str, url: str, text: str) -> list[dict]:
    if kind == "notes":
        parts = re.split(r"(?m)^(\S.* \(\d{4}-\d\d-\d\d\))\n-+$", text)
        entries = [{"title": t, "url": url, "body": b} for t, b in zip(parts[1::2], parts[2::2])]
    else:
        entries = [
            {
                "title": (e.findtext(ATOM + "title") or "").strip(),
                "url": next((link.get("href") for link in e.iter(ATOM + "link") if link.get("rel", "alternate") == "alternate"), url),
                "body": e.findtext(ATOM + "content") or "",
            }
            for e in ET.fromstring(text).iter(ATOM + "entry")
        ]
    if not entries:
        raise ValueError("no entry found: has the format changed?")  # also keeps the state from being emptied
    return entries


def news_text(body: str) -> str:
    """Text of the entry without its bug-fix and housekeeping sections."""
    kept, start, keep = [], 0, True
    for m in HEADING.finditer(body):
        if keep:
            kept.append(body[start : m.start()])
        title = to_text(m[1] or m[2])
        keep, start = not IGNORED_SECTION.fullmatch(title), m.end()
    if keep:
        kept.append(body[start:])
    return to_text(" ".join(kept))


def match(text: str, tool: str, questions: dict[str, dict], keywords: dict[str, list[str]]) -> dict[str, str]:
    """Question id -> excerpt around the first keyword found."""
    found = {}
    for qid, phrases in keywords.items():
        if questions[qid].get("tool") != tool:
            continue
        m = re.search(r"(?<!\w)(" + "|".join(map(re.escape, phrases)) + r")(?!\w)", text, re.I)
        if m:
            found[qid] = text[max(0, m.start() - 200) : m.end() + 200]
    return found


def digest(entry: dict) -> str:
    return hashlib.sha256((entry["title"] + entry["body"]).encode()).hexdigest()[:16]


def main() -> int:
    root = Path.cwd()
    questions = {p.stem: load_yaml(p) for p in sorted((root / "questions").glob("*.yaml"))}
    keywords = load_yaml(root / "sources" / "keywords.yml")
    state_path = root / "state" / "seen.json"
    state = json.loads(state_path.read_text()) if state_path.exists() else {"feeds": {}, "unmatched": []}
    failed = False

    for feed in load_yaml(root / "sources" / "feeds.yml"):
        url, tool = feed["url"], feed["tool"]
        known = state["feeds"].get(url)
        try:
            if not allowed(url):
                raise ValueError("forbidden by robots.txt")
            text, etag = get(url, known and known["etag"])
            entries = parse(feed["type"], url, text)
        except HTTPError as e:
            if e.code != 304:
                print(f"{url}: {e}", file=sys.stderr)
                failed = True
            continue
        except (OSError, ValueError, ET.ParseError) as e:
            print(f"{url}: {e}", file=sys.stderr)
            failed = True
            continue
        # first run on a feed: everything in it is already known
        new = [e for e in entries if digest(e) not in known["seen"]] if known else []
        for entry in new:
            if PRERELEASE.search(entry["title"]):
                continue
            hits = match(news_text(entry["body"]), tool, questions, keywords)
            for qid, excerpt in hits.items():
                report_question(qid, f"Nouveauté {tool} : [{entry['title']}]({entry['url']})\n\n{code_block(excerpt)}")
            if not hits:
                state["unmatched"].append({"tool": tool, "title": entry["title"], "url": entry["url"]})
        state["feeds"][url] = {"etag": etag, "seen": [digest(e) for e in entries]}
        print(f"{tool}: {len(new)} new entries")

    today = date.today()
    for qid, q in questions.items():
        if q.get("review_after", "9999") < today.isoformat():
            report_question(qid, f"`review_after` est dépassée : {q['review_after']}.")
    if today.weekday() == 0 and state["unmatched"]:
        lines = [f"- {u['tool']} : [{u['title']}]({u['url']})" for u in state["unmatched"]]
        open_issue(f"Nouveautés non rattachées ({today})", "nouveautés", "Faut-il enrichir `sources/keywords.yml` ?\n\n" + "\n".join(lines))
        state["unmatched"] = []

    state_path.write_text(json.dumps(state, ensure_ascii=False, indent=1) + "\n")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
