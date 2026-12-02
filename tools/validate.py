"""Blocking checks on questions/ (cahier des charges, section 5). Usage: python -m tools.validate [repo_root]"""

import json
import re
import sys
from pathlib import Path

import yaml
from jsonschema import Draft202012Validator, FormatChecker

SCHEMA = json.loads((Path(__file__).parent.parent / "schema" / "question.schema.json").read_text())
VALIDATOR = Draft202012Validator(SCHEMA, format_checker=FormatChecker())


class Loader(yaml.SafeLoader):
    """YAML 1.1 reads on/off/yes/no as booleans, which breaks the `on:` key; keep only true/false."""


Loader.yaml_implicit_resolvers = {
    k: [(tag, rx) for tag, rx in v if tag != "tag:yaml.org,2002:bool"] for k, v in yaml.SafeLoader.yaml_implicit_resolvers.items()
}
Loader.add_implicit_resolver("tag:yaml.org,2002:bool", re.compile(r"^(?:true|True|TRUE|false|False|FALSE)$"), list("tTfF"))


def parse_yaml(text: str):
    # YAML turns dates into date objects; the schema expects ISO strings.
    return json.loads(json.dumps(yaml.load(text, Loader=Loader), default=str))


def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", str(text)).strip().casefold()


def load_yaml(path: Path):
    return parse_yaml(path.read_text())


def load_concept_header(path: Path) -> dict:
    parts = path.read_text().split("---", 2)
    if len(parts) < 3 or parts[0].strip():
        raise ValueError("missing YAML front matter")
    return parse_yaml(parts[1])


def load_programme(root: Path) -> dict:
    return parse_yaml((root / "concepts" / "programme.yml").read_text())


def validate_repo(root: Path) -> list[str]:
    errors = []
    seen_texts = {}
    programme = {c["id"]: c for c in load_programme(root)["concepts"]}
    for c in programme.values():
        # an unquoted comma in a {...} entry silently splits the title into extra keys
        if set(c) != {"order", "id", "domain", "title"}:
            errors.append(f"programme.yml: {c['id']} must have exactly order, id, domain, title (quote titles with commas)")

    for sheet in sorted((root / "concepts").glob("*.md")):
        try:
            header = load_concept_header(sheet)
        except (ValueError, yaml.YAMLError) as e:
            errors.append(f"{sheet.name}: {e}")
            continue
        if sheet.stem not in programme:
            errors.append(f"{sheet.name}: concept not in concepts/programme.yml")
        elif header.get("id") != sheet.stem or header.get("domain") != programme[sheet.stem]["domain"]:
            errors.append(f"{sheet.name}: header id/domain must match programme.yml")

    for path in sorted((root / "questions").glob("*.yaml")):
        name = path.name
        try:
            q = load_yaml(path)
        except yaml.YAMLError as e:
            errors.append(f"{name}: invalid YAML: {e}")
            continue
        schema_errors = list(VALIDATOR.iter_errors(q))
        if schema_errors:
            errors += [f"{name}: {'/'.join(map(str, e.absolute_path)) or '<root>'}: {e.message}" for e in schema_errors]
            continue

        if path.stem != q["id"]:
            errors.append(f"{name}: file name must be '{q['id']}.yaml'")
        if not q["id"].startswith(q["concept"] + "-"):
            errors.append(f"{name}: id must start with concept '{q['concept']}-'")

        concept = programme.get(q["concept"])
        if concept is None:
            errors.append(f"{name}: concept '{q['concept']}' not in concepts/programme.yml")
        elif concept["domain"] != q["domain"]:
            errors.append(f"{name}: domain '{q['domain']}' differs from concept domain '{concept['domain']}'")
        if not (root / "concepts" / f"{q['concept']}.md").exists():
            errors.append(f"{name}: concept sheet concepts/{q['concept']}.md not found")

        if len({normalize(o) for o in q["options"]}) != 4:
            errors.append(f"{name}: the 4 options must be distinct")

        text = normalize(q["question"]) + "|" + normalize(q.get("code", {}).get("text", ""))
        if text in seen_texts:
            errors.append(f"{name}: duplicate of {seen_texts[text]}")
        seen_texts[text] = name
    return errors


def main() -> int:
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
    errors = validate_repo(root)
    for e in errors:
        print(e, file=sys.stderr)
    count = len(list((root / "questions").glob("*.yaml")))
    print(f"{count} question(s), {len(errors)} error(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
