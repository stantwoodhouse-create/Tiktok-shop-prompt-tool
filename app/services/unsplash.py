import os

import requests

TRADE_KEYWORDS = {
    "pressure_washing": "pressure washing driveway",
    "landscaping": "landscaping garden",
    "cleaning": "house cleaning service",
    "plumbing": "plumber pipes tools",
    "electrician": "electrician wiring",
    "other": "local service business",
}

FALLBACK_IMAGES = {
    "pressure_washing": "https://source.unsplash.com/1600x900/?pressure-washing",
    "landscaping": "https://source.unsplash.com/1600x900/?landscaping",
    "cleaning": "https://source.unsplash.com/1600x900/?cleaning",
    "plumbing": "https://source.unsplash.com/1600x900/?plumbing",
    "electrician": "https://source.unsplash.com/1600x900/?electrician",
    "other": "https://source.unsplash.com/1600x900/?business",
}


def get_photos_for_trade(trade: str, count: int = 4):
    access_key = os.environ.get("UNSPLASH_ACCESS_KEY")
    keyword = TRADE_KEYWORDS.get(trade, TRADE_KEYWORDS["other"])

    if not access_key:
        return [FALLBACK_IMAGES.get(trade, FALLBACK_IMAGES["other"])] * count

    try:
        resp = requests.get(
            "https://api.unsplash.com/search/photos",
            params={"query": keyword, "per_page": count},
            headers={"Authorization": f"Client-ID {access_key}"},
            timeout=10,
        )
        resp.raise_for_status()
        results = resp.json().get("results", [])
        urls = [r["urls"]["regular"] for r in results]
        if not urls:
            return [FALLBACK_IMAGES.get(trade, FALLBACK_IMAGES["other"])] * count
        while len(urls) < count:
            urls.append(urls[-1])
        return urls[:count]
    except requests.RequestException:
        return [FALLBACK_IMAGES.get(trade, FALLBACK_IMAGES["other"])] * count
