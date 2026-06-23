"""Checks whether a business already has a website.

Uses the Google Custom Search JSON API when credentials are configured
(reliable, ToS-compliant). Falls back to a plain HTML scrape of a Google
search results page when no API key is set — this is best-effort only and
may be rate-limited or blocked by Google, since it isn't an official API.
"""
import os
import re

import requests
from bs4 import BeautifulSoup

SOCIAL_DOMAINS = (
    "facebook.com",
    "instagram.com",
    "linkedin.com",
    "twitter.com",
    "x.com",
    "yelp.com",
    "youtube.com",
    "tiktok.com",
    "google.com",
    "maps.google.com",
    "yell.com",
)


def _is_real_business_site(url: str) -> bool:
    return not any(domain in url for domain in SOCIAL_DOMAINS)


def check_via_custom_search(query: str):
    api_key = os.environ.get("GOOGLE_API_KEY")
    cse_id = os.environ.get("GOOGLE_CSE_ID")
    if not api_key or not cse_id:
        return None

    resp = requests.get(
        "https://www.googleapis.com/customsearch/v1",
        params={"key": api_key, "cx": cse_id, "q": query, "num": 5},
        timeout=10,
    )
    resp.raise_for_status()
    data = resp.json()
    for item in data.get("items", []):
        link = item.get("link", "")
        if _is_real_business_site(link):
            return link
    return False


def check_via_scrape(query: str):
    headers = {"User-Agent": "Mozilla/5.0 (compatible; LeadFinder/1.0)"}
    resp = requests.get(
        "https://www.google.com/search",
        params={"q": query},
        headers=headers,
        timeout=10,
    )
    if resp.status_code != 200:
        return None

    soup = BeautifulSoup(resp.text, "html.parser")
    for a in soup.select("a"):
        href = a.get("href", "")
        match = re.search(r"https?://[^&]+", href)
        if not match:
            continue
        url = match.group(0)
        if _is_real_business_site(url):
            return url
    return False


def business_has_website(name: str, location: str = ""):
    """Returns (has_website: bool, detail: str)."""
    query = f"{name} {location}".strip()
    try:
        result = check_via_custom_search(query)
        if result is None:
            result = check_via_scrape(query)
    except requests.RequestException as exc:
        return None, f"Lookup failed: {exc}"

    if result is None:
        return None, "No Google API configured and scrape lookup failed."
    if result is False:
        return False, "No independent website found."
    return True, result
