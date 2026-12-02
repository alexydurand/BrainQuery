import copy

import pytest
import yaml

from tools.check_sql import check_repo
from tools.validate import validate_repo

VALID = {
    "id": "c01-test-001",
    "concept": "c01-test",
    "domain": "sql-analytique",
    "kind": "durable",
    "difficulty": "intermediaire",
    "format": "conceptuelle",
    "question": "Que fait la clause WITH ?",
    "options": ["A", "B", "C", "D"],
    "correct_index": 1,
    "explanation": "B est correcte parce que... ; A, C et D sont fausses parce que...",
    "key_takeaway": "Une règle d'or en une phrase.",
    "sources": [{"url": "https://example.org/doc", "quote": "WITH provides a way", "retrieved_on": "2026-12-02"}],
    "verified_on": "2026-12-02",
    "independent_check": {"result": "pass", "on": "2026-12-02"},
}

WITH_CHECK = {
    **{k: v for k, v in VALID.items() if k not in ("sources", "independent_check")},
    "id": "c01-test-002",
    "question": "Combien de lignes renvoie cette requête ?",
    "options": ["1", "2", "3", "4"],
    "correct_index": 2,
    "check": {"dataset": "datasets/t.csv", "query": "SELECT count(*) FROM t", "expected_result": "3"},
}


PROGRAMME = """domains:
  - {id: sql-analytique, label: SQL analytique, kind: durable}
concepts:
  - {order: 1, id: c01-test, domain: sql-analytique, title: Test}
  - {order: 2, id: c02-later, domain: sql-analytique, title: Plus tard}
"""


def make_repo(tmp_path, *questions):
    (tmp_path / "concepts").mkdir()
    (tmp_path / "concepts" / "programme.yml").write_text(PROGRAMME)
    (tmp_path / "concepts" / "c01-test.md").write_text("---\nid: c01-test\ndomain: sql-analytique\n---\n# Test\n")
    (tmp_path / "datasets").mkdir()
    (tmp_path / "datasets" / "t.csv").write_text("x\n1\n2\n3\n")
    (tmp_path / "questions").mkdir()
    for q in questions:
        (tmp_path / "questions" / f"{q['id']}.yaml").write_text(yaml.safe_dump(q, allow_unicode=True))
    return tmp_path


def mutated(base, change):
    q = copy.deepcopy(base)
    change(q)
    return q


def test_valid_questions_pass(tmp_path):
    root = make_repo(tmp_path, VALID, WITH_CHECK)
    assert validate_repo(root) == []
    assert check_repo(root) == []


INVALID = {
    "missing field": lambda q: q.pop("explanation"),
    "unknown domain": lambda q: q.update(domain="cuisine"),
    "three options": lambda q: q["options"].pop(),
    "duplicate options": lambda q: q.update(options=["A", "b ", "B", "D"]),
    "no source nor check": lambda q: q.pop("sources"),
    "quote over 25 words": lambda q: q["sources"][0].update(quote=" ".join(["mot"] * 26)),
    "independent check failed": lambda q: q["independent_check"].update(result="fail"),
    "no independent check": lambda q: q.pop("independent_check"),
    "perishable without review_after": lambda q: q.update(kind="perissable", tool="bigquery", tech_status="ga"),
    "durable with review_after": lambda q: q.update(review_after="2027-03-03"),
    "bad date": lambda q: q.update(verified_on="2026-13-45"),
    "unknown concept": lambda q: q.update(concept="c09-absent", id="c09-absent-001"),
    "id not matching concept": lambda q: q.update(id="c02-other-001"),
    "domain differs from concept": lambda q: q.update(domain="machine-learning"),
}


@pytest.mark.parametrize("change", INVALID.values(), ids=INVALID.keys())
def test_invalid_question_fails(tmp_path, change):
    q = mutated(VALID, change)
    assert validate_repo(make_repo(tmp_path, q))


def test_on_key_is_not_a_boolean():
    from tools.validate import parse_yaml

    assert parse_yaml("independent_check: {result: pass, on: 2026-12-02}\nflag: true") == {
        "independent_check": {"result": "pass", "on": "2026-12-02"},
        "flag": True,
    }


def test_programme_title_with_unquoted_comma_fails(tmp_path):
    root = make_repo(tmp_path, VALID)
    p = root / "concepts" / "programme.yml"
    p.write_text(p.read_text().replace("title: Plus tard}", "title: Plus, tard}"))
    assert any("quote titles with commas" in e for e in validate_repo(root))


def test_sheet_must_be_in_programme(tmp_path):
    root = make_repo(tmp_path, VALID)
    (root / "concepts" / "c09-orphan.md").write_text("---\nid: c09-orphan\ndomain: sql-analytique\n---\n")
    assert any("not in concepts/programme.yml" in e for e in validate_repo(root))


def test_sheet_header_must_match_programme(tmp_path):
    root = make_repo(tmp_path, VALID)
    (root / "concepts" / "c01-test.md").write_text("---\nid: c01-test\ndomain: machine-learning\n---\n")
    assert any("must match programme.yml" in e for e in validate_repo(root))


def test_missing_sheet_fails(tmp_path):
    root = make_repo(tmp_path, mutated(VALID, lambda q: q.update(concept="c02-later", id="c02-later-001")))
    assert any("c02-later.md not found" in e for e in validate_repo(root))


def test_file_name_must_match_id(tmp_path):
    root = make_repo(tmp_path, VALID)
    (root / "questions" / "c01-test-001.yaml").rename(root / "questions" / "c01-test-999.yaml")
    assert any("file name" in e for e in validate_repo(root))


def test_duplicate_question_fails(tmp_path):
    root = make_repo(tmp_path, VALID, mutated(VALID, lambda q: q.update(id="c01-test-003", question="  que fait la clause  with ? ")))
    assert any("duplicate" in e for e in validate_repo(root))


SQL_INVALID = {
    "wrong expected result": lambda q: q["check"].update(expected_result="4"),
    "expected matches wrong option": lambda q: q.update(correct_index=1),
    "query error": lambda q: q["check"].update(query="SELECT nope FROM t"),
    "missing dataset": lambda q: q["check"].update(dataset="datasets/absent.csv"),
}


@pytest.mark.parametrize("change", SQL_INVALID.values(), ids=SQL_INVALID.keys())
def test_invalid_sql_check_fails(tmp_path, change):
    root = make_repo(tmp_path, mutated(WITH_CHECK, change))
    assert check_repo(root)


def test_query_can_join_several_datasets(tmp_path):
    q = mutated(WITH_CHECK, lambda q: q["check"].update(query="SELECT count(*) FROM t JOIN u ON t.x = u.x"))
    root = make_repo(tmp_path, q)
    (root / "datasets" / "u.csv").write_text("x\n1\n2\n3\n")
    assert check_repo(root) == []


def test_multi_row_result_rendering(tmp_path):
    q = mutated(WITH_CHECK, lambda q: q.update(options=["1\n2", "1 | 2", "2\n3", "3"], correct_index=2))
    q["check"].update(query="SELECT x FROM t WHERE x > 1 ORDER BY x", expected_result="2\n3")
    root = make_repo(tmp_path, q)
    assert check_repo(root) == []
