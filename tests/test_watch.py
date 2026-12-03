from pathlib import Path

import pytest

from tools.check_quotes import missing_quotes
from tools.issues import code_block, stale_ids
from tools.validate import load_yaml
from tools.watch_feeds import match, news_text, parse

ROOT = Path(__file__).parent.parent

ATOM = """<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>v2</title>
<link rel="alternate" href="https://example.org/v2"/>
<content type="html">&lt;h3&gt;Features&lt;/h3&gt;&lt;p&gt;New default for &lt;code&gt;catchup&lt;/code&gt;.&lt;/p&gt;&lt;h3&gt;Fixes&lt;/h3&gt;&lt;p&gt;Repair retries.&lt;/p&gt;</content>
</entry></feed>"""

NOTES = """Intro

Airflow 3.1.0 (2026-01-02)
--------------------------

Significant Changes
^^^^^^^^^^^^^^^^^^^
catchup is now off.

Bug Fixes
^^^^^^^^^
- Fix retries
"""


@pytest.mark.parametrize("kind, text, title", [("atom", ATOM, "v2"), ("notes", NOTES, "Airflow 3.1.0 (2026-01-02)")])
def test_news_reach_the_right_question(kind, text, title):
    [entry] = parse(kind, "https://example.org", text)
    assert entry["title"] == title
    questions = {"a": {"tool": "airflow"}, "b": {"tool": "dbt"}, "c": {"tool": "airflow"}}
    keywords = {"a": ["catchup"], "b": ["catchup"], "c": ["retries"]}  # b: other tool; c: only in the bug fixes
    hits = match(news_text(entry["body"]), "airflow", questions, keywords)
    assert list(hits) == ["a"] and "catchup" in hits["a"]


def test_keyword_is_a_whole_word():
    assert match("catchups everywhere", "t", {"a": {"tool": "t"}}, {"a": ["catchup"]}) == {}


def test_empty_feed_is_an_error():
    with pytest.raises(ValueError):
        parse("atom", "u", '<feed xmlns="http://www.w3.org/2005/Atom"/>')


def test_quote_matching():
    page = "<script>no</script><p>It’s <b>bo</b>ld\n  text</p><p>next</p>"
    quotes = {("q1", "It's bold text next"), ("q2", "absent")}
    assert missing_quotes(page, quotes) == [("q2", "absent")]


def test_only_labelled_issues_make_a_question_stale():
    issue = lambda title, *labels: {"title": title, "labels": [{"name": l} for l in labels]}
    assert stale_ids([issue("Signalement : c01-cte-001", "signalement"), issue("Péremption : c02-x-002"), issue("Lien : u", "lien")]) == ["c01-cte-001"]


def test_outside_text_cannot_leave_its_code_block():
    assert code_block("a ``` @someone").count("```") == 2


def test_keywords_and_feeds_match_the_questions():
    tools = {f["tool"] for f in load_yaml(ROOT / "sources" / "feeds.yml")}
    for qid in load_yaml(ROOT / "sources" / "keywords.yml"):
        assert load_yaml(ROOT / "questions" / f"{qid}.yaml")["tool"] in tools, qid
