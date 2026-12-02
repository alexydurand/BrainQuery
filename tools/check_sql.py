"""Runs each question's check.query with DuckDB and compares it to the correct option.
Every datasets/<name>.csv is exposed as table <name>; check.dataset names the main one. Usage: python -m tools.check_sql [repo_root]"""

import re
import sys
from pathlib import Path

import duckdb

from tools.validate import load_yaml, normalize


def render(rows: list[tuple]) -> str:
    """One row per line, values separated by ' | '."""
    return "\n".join(" | ".join("NULL" if v is None else str(v) for v in row) for row in rows)


def check_question(root: Path, q: dict) -> list[str]:
    check = q["check"]
    dataset = root / check["dataset"]
    if not dataset.exists():
        return [f"dataset {check['dataset']} not found"]
    con = duckdb.connect()
    try:
        # every datasets/<name>.csv is a table, so a query can join several of them
        for csv in sorted((root / "datasets").glob("*.csv")):
            if re.fullmatch(r"[a-z0-9_]+", csv.stem):
                path = csv.as_posix().replace("'", "''")
                con.execute(f"CREATE VIEW {csv.stem} AS SELECT * FROM read_csv_auto('{path}')")
        result = render(con.execute(check["query"]).fetchall())
    except duckdb.Error as e:
        return [f"query failed: {e}"]
    finally:
        con.close()

    errors = []
    expected = normalize(check["expected_result"])
    if normalize(result) != expected:
        errors.append(f"query returned {result!r}, expected_result is {check['expected_result']!r}")
    matching = [i for i, o in enumerate(q["options"]) if normalize(o) == expected]
    if matching != [q["correct_index"]]:
        errors.append(f"expected_result must match the correct option (index {q['correct_index']}) and no other, matches {matching}")
    return errors


def check_repo(root: Path) -> list[str]:
    errors = []
    for path in sorted((root / "questions").glob("*.yaml")):
        q = load_yaml(path)
        if isinstance(q, dict) and isinstance(q.get("check"), dict):
            errors += [f"{path.name}: {e}" for e in check_question(root, q)]
    return errors


def main() -> int:
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
    errors = check_repo(root)
    for e in errors:
        print(e, file=sys.stderr)
    print(f"{len(errors)} SQL check error(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
