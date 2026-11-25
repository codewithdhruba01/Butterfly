"""
src/web_search.py

Performs live web search using DuckDuckGo HTML / ddgs with optional Tavily fallback.
Returns structured snippets, titles, and URLs for RAG synthesis.
"""

import os
import re
import logging
import urllib.parse
from typing import List, Dict, Any

import requests
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/126.0.0.0 Safari/537.36"
)


def _search_duckduckgo_html(query: str, max_results: int = 5) -> List[Dict[str, Any]]:
    """
    Search DuckDuckGo using its lightweight HTML endpoint.
    Zero API keys needed, zero rate-limit friction for standard queries.
    """
    url = "https://html.duckduckgo.com/html/"
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
    }
    data = {"q": query}
    try:
        response = requests.post(url, data=data, headers=headers, timeout=10)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, "html.parser")
        results = []

        for item in soup.select(".result"):
            if len(results) >= max_results:
                break
            a_tag = item.select_one(".result__a")
            snippet_tag = item.select_one(".result__snippet")
            if not a_tag:
                continue

            raw_href = a_tag.get("href", "")
            # DuckDuckGo wraps URLs in /l/?kh=-1&uddg=<actual_url>
            parsed = urllib.parse.urlparse(raw_href)
            actual_url = raw_href
            if "uddg" in parsed.query:
                parsed_qs = urllib.parse.parse_qs(parsed.query)
                actual_url = parsed_qs.get("uddg", [raw_href])[0]

            if not actual_url.startswith("http"):
                continue

            title = a_tag.get_text(strip=True)
            snippet = snippet_tag.get_text(strip=True) if snippet_tag else ""
            if not title or not snippet:
                continue

            results.append(
                {
                    "title": title,
                    "url": actual_url,
                    "snippet": snippet,
                    "source": actual_url,
                    "type": "web",
                }
            )

        return results
    except Exception as exc:
        logger.warning(f"DuckDuckGo HTML search failed for query '{query}': {exc}")
        return []


def _search_ddgs(query: str, max_results: int = 5) -> List[Dict[str, Any]]:
    """Attempt search via ddgs python library if installed."""
    try:
        from ddgs import DDGS
        raw_items = list(DDGS().text(query, max_results=max_results))
        results = []
        for item in raw_items:
            href = item.get("href") or item.get("link") or ""
            title = item.get("title") or ""
            body = item.get("body") or item.get("snippet") or ""
            if href and title:
                results.append(
                    {
                        "title": title,
                        "url": href,
                        "snippet": body,
                        "source": href,
                        "type": "web",
                    }
                )
        return results
    except Exception as exc:
        logger.debug(f"ddgs search failed: {exc}")
        return []


def _search_tavily(query: str, max_results: int = 5) -> List[Dict[str, Any]]:
    """Search via Tavily API if TAVILY_API_KEY is configured."""
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        return []

    try:
        payload = {
            "api_key": api_key,
            "query": query,
            "search_depth": "basic",
            "max_results": max_results,
        }
        res = requests.post("https://api.tavily.com/search", json=payload, timeout=10)
        res.raise_for_status()
        data = res.json()
        results = []
        for r in data.get("results", []):
            url = r.get("url") or ""
            title = r.get("title") or ""
            content = r.get("content") or ""
            if url and title:
                results.append(
                    {
                        "title": title,
                        "url": url,
                        "snippet": content,
                        "source": url,
                        "type": "web",
                    }
                )
        return results
    except Exception as exc:
        logger.warning(f"Tavily search failed: {exc}")
        return []


def perform_web_search(query: str, max_results: int = 5) -> List[Dict[str, Any]]:
    """
    Search the live web for the given query.
    Tries DuckDuckGo HTML first (reliable & free), then ddgs, then Tavily.
    """
    clean_query = query.strip()
    if not clean_query:
        return []

    # 1. Try DuckDuckGo HTML
    results = _search_duckduckgo_html(clean_query, max_results=max_results)
    if results:
        return results

    # 2. Fallback to ddgs library
    results = _search_ddgs(clean_query, max_results=max_results)
    if results:
        return results

    # 3. Fallback to Tavily if API key is set
    results = _search_tavily(clean_query, max_results=max_results)
    if results:
        return results

    return []
