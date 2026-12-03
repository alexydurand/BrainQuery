"""Checks that the quotes of the questions are still in their source pages, and that the links answer.
Usage: python -m tools.check_quotes questions/<id>.yaml ... -> fails on any problem (pull requests)
       python -m tools.check_quotes                         -> checks everything and opens issues (every night)"""

import sys
from collections import defaultdict
from pathlib import Path
from urllib.error import HTTPError

from tools.fetch import allowed, get, to_text
from tools.issues import code_block, open_issue, report_question
from tools.validate import load_concept_header, load_yaml

QUOTES = str.maketrans("’‘“”", "''\"\"")


def normalize(text: str) -> str:
    return " ".join(text.split()).translate(QUOTES)


def missing_quotes(page: str, quotes: set[tuple[str, str]]) -> list[tuple[str, str]]:
    """The (question id, quote) pairs whose quote is not in the page."""
    text = normalize(to_text(page))
    return sorted((qid, quote) for qid, quote in quotes if normalize(quote) not in text)


def fetch_page(url: str) -> str:
    try:
        return get(url)[0]
    except OSError as e:
        if isinstance(e, HTTPError) and e.code < 500:
            raise
        return get(url)[0]  # one more try: the site may have hiccuped


def main(args: list[str]) -> int:
    quotes = defaultdict(set)  # url -> {(question id, quote)}
    for path in map(Path, args or sorted(Path("questions").glob("*.yaml"))):
        for s in load_yaml(path).get("sources", []):
            quotes[s["url"]].add((path.stem, s["quote"]))
    if not args:
        for path in Path("concepts").glob("*.md"):
            for s in load_concept_header(path).get("sources", []):
                quotes[s["url"]]  # link check only

    problems = 0
    for url, expected in quotes.items():
        try:
            if not allowed(url):
                print(f"{url}: forbidden by robots.txt, not checked", file=sys.stderr)
                problems += 1
                continue
            page = fetch_page(url)
        except OSError as e:
            problems += 1
            print(f"{url}: {e}", file=sys.stderr)
            # 403 and 429 mean the site turns robots away: the link itself is not broken
            if not args and not (isinstance(e, HTTPError) and e.code in (403, 429)):
                open_issue(f"Lien : {url}", "lien", f"La source ne répond pas : {e}")
            continue
        for qid, quote in missing_quotes(page, expected):
            problems += 1
            print(f"{qid}: quote not found in {url}: {quote}", file=sys.stderr)
            if not args:
                report_question(qid, f"Citation introuvable dans {url} :\n\n{code_block(quote)}")
    print(f"{len(quotes)} page(s), {problems} problem(s)")
    return 1 if args and problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
