from tests.test_checks import VALID, WITH_CHECK, make_repo
from tools.build_site_data import build


def test_build_outputs(tmp_path):
    root = make_repo(tmp_path, VALID, WITH_CHECK)
    sheet = root / "concepts" / "c01-test.md"
    sheet.write_text(sheet.read_text() + "\n```sql\nSELECT 1;\n```\n\n<script>alert(1)</script>\n")

    data = build(root)

    assert [q["id"] for q in data["questions.json"]] == ["c01-test-001", "c01-test-002"]
    assert data["questions.json"][0]["independent_check"]["on"] == "2026-12-02"
    c1, c2 = data["concepts.json"]["concepts"]
    assert (c1["id"], c1["question_count"], c2["question_count"]) == ("c01-test", 2, 0)
    assert "<code" in c1["sheet"]["html"] and "SELECT 1;" in c1["sheet"]["html"]
    assert "<script>" not in c1["sheet"]["html"]  # raw HTML is escaped
    assert c2["sheet"] is None
    assert data["concepts.json"]["domains"][0]["id"] == "sql-analytique"
