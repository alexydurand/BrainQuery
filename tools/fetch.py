"""Polite HTTP access shared by watch_feeds and check_quotes: robots.txt, one request per second, a User-Agent naming the project."""

import html
import re
import time
from functools import lru_cache
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser

USER_AGENT = "BrainQuery-watch/1.1"


def get(url: str, etag: str | None = None) -> tuple[str, str | None]:
    """Returns (text, ETag). Raises HTTPError 304 when the page still has this etag."""
    time.sleep(1)
    headers = {"User-Agent": USER_AGENT} | ({"If-None-Match": etag} if etag else {})
    with urlopen(Request(url, headers=headers), timeout=30) as r:
        return r.read().decode(r.headers.get_content_charset() or "utf-8", "replace"), r.headers.get("ETag")


@lru_cache
def robots(origin: str) -> RobotFileParser:
    # shortcut: the standard parser ignores wildcards in paths, enough while sources are public documentation pages
    parser = RobotFileParser()
    try:
        parser.parse(get(f"{origin}/robots.txt")[0].splitlines())
    except HTTPError as e:
        if e.code >= 500:
            raise
        parser.parse([])  # no readable robots.txt: no rule
    return parser


def allowed(url: str) -> bool:
    parts = urlsplit(url)
    return robots(f"{parts.scheme}://{parts.netloc}").can_fetch(USER_AGENT, url)


def to_text(page: str) -> str:
    """Visible text on one line. Inline tags vanish without adding a space, block tags become one."""
    page = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", page)
    page = re.sub(r"(?i)</?(p|div|li|ul|ol|br|td|th|tr|h\d|table|pre|section|dt|dd)\b[^>]*>", " ", page)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]*>", "", page))).strip()
