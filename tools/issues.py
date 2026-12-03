"""GitHub issues opened by the watcher, through the gh command line.
Usage: python -m tools.issues -> state/stale.json, the questions with an open issue"""

import json
import re
import subprocess
from pathlib import Path

STALE_LABELS = {"péremption", "signalement"}  # only people with rights on the repository can set labels


def gh(*args: str) -> str:
    return subprocess.run(["gh", *args], check=True, stdout=subprocess.PIPE, text=True).stdout


def open_issues() -> list[dict]:
    return json.loads(gh("issue", "list", "--state", "open", "--limit", "1000", "--json", "title,labels"))


def open_issue(title: str, label: str, body: str) -> None:
    """Does nothing when an open issue already has this title."""
    if title not in {i["title"] for i in open_issues()}:
        print(gh("issue", "create", "--title", title, "--label", label, "--body", body).strip())


def report_question(qid: str, body: str) -> None:
    open_issue(f"Péremption : {qid}", "péremption", f"Question : `questions/{qid}.yaml`\n\n{body}")


def code_block(text: str) -> str:
    """Outside text, shown as is: in a code block, GitHub turns no @name or #123 into a mention."""
    return "```text\n" + text.replace("`", "'") + "\n```"


def stale_ids(issues: list[dict]) -> list[str]:
    found = set()
    for i in issues:
        m = re.search(r"\bc\d\d-[a-z0-9-]+-\d{3}\b", i["title"])
        if m and STALE_LABELS & {label["name"] for label in i["labels"]}:
            found.add(m[0])
    return sorted(found)


if __name__ == "__main__":
    Path("state/stale.json").write_text(json.dumps(stale_ids(open_issues()), indent=1) + "\n")
