"""Builds the site's JSON data from questions/ and concepts/. The site never reads YAML.
Usage: python -m tools.build_site_data [repo_root] -> site/public/data/{questions,concepts,stale}.json"""

import json
import sys
from pathlib import Path

import markdown

from tools.validate import load_concept_header, load_programme, load_yaml, validate_repo


def to_html(text: str) -> str:
    md = markdown.Markdown(extensions=["fenced_code"])
    # Raw HTML in a sheet is shown as text, never injected into the page.
    md.preprocessors.deregister("html_block")
    md.inlinePatterns.deregister("html")
    return md.convert(text)


def build(root: Path) -> dict[str, object]:
    programme = load_programme(root)
    questions = [load_yaml(p) for p in sorted((root / "questions").glob("*.yaml"))]
    counts = {}
    for q in questions:
        counts[q["concept"]] = counts.get(q["concept"], 0) + 1

    concepts = []
    for c in sorted(programme["concepts"], key=lambda c: c["order"]):
        sheet_path = root / "concepts" / f"{c['id']}.md"
        sheet = None
        if sheet_path.exists():
            header = load_concept_header(sheet_path)
            body = sheet_path.read_text().split("---", 2)[2]
            sheet = {"html": to_html(body), "sources": header.get("sources", [])}
        concepts.append({**c, "sheet": sheet, "question_count": counts.get(c["id"], 0)})

    stale = root / "state" / "stale.json"
    return {
        "stale.json": json.loads(stale.read_text()) if stale.exists() else [],
        "questions.json": questions,
        "concepts.json": {"domains": programme["domains"], "concepts": concepts},
    }


def main() -> int:
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
    errors = validate_repo(root)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        print("Invalid content: run python -m tools.validate", file=sys.stderr)
        return 1
    out = root / "site" / "public" / "data"
    out.mkdir(parents=True, exist_ok=True)
    for name, data in build(root).items():
        (out / name).write_text(json.dumps(data, ensure_ascii=False, indent=1))
        print(f"wrote {(out / name).relative_to(root)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
