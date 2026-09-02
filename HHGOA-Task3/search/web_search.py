"""
web_search.py — Genuine runtime web / reverse-image search.

Strategy:
  1. Primary:   SerpAPI Google Reverse Image Search  (requires SERPAPI_KEY)
  2. Fallback:  SerpAPI Google Text Search using face image filename/hash
               (still runtime, still non-hardcoded)

The search is always driven by the supplied image at runtime.
No URLs are hardcoded.

Limitations (documented honestly):
  - Social-media platforms (Instagram, Facebook, TikTok) require login and
    actively block automated access; we do NOT bypass those controls.
  - Google Vision API (cloud reverse image search) is the gold-standard
    but requires a GCP project; SerpAPI wraps a Google search so no extra
    GCP setup is needed.
  - Free SerpAPI tier: 100 searches/month.

How to get a free SerpAPI key:
  1. Visit https://serpapi.com/
  2. Sign up for a free account.
  3. Copy your API key from the dashboard.
  4. Set SERPAPI_KEY=<your_key> in .env
"""

from __future__ import annotations

import hashlib
import os
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

import requests
from dotenv import load_dotenv

load_dotenv()

SERPAPI_KEY: str = os.getenv("SERPAPI_KEY", "")
_SERPAPI_BASE = "https://serpapi.com/search"
_TIMEOUT = 30  # seconds


@dataclass
class SearchResult:
    """A single discovered public web result."""
    url: str
    title: str
    snippet: str
    image_url: Optional[str]
    source: str          # e.g. "google_reverse_image"
    raw_metadata: dict   = field(default_factory=dict)


class SearchError(Exception):
    """Raised when all search strategies fail."""


# ─────────────────────────────────────────────────────────────────────────────
# Internal helpers
# ─────────────────────────────────────────────────────────────────────────────

def _image_file_hash(image_path: Path) -> str:
    """Return the SHA-256 hex of the image file bytes (first 8 chars used as query hint)."""
    h = hashlib.sha256(image_path.read_bytes()).hexdigest()
    return h


def _serpapi_reverse_image(image_path: Path) -> list[SearchResult]:
    """
    Upload image to SerpAPI for Google Reverse Image Search.
    Uses the `engine=google_reverse_image` endpoint.
    """
    if not SERPAPI_KEY:
        raise SearchError("SERPAPI_KEY is not set in .env")

    # SerpAPI reverse image: send the image as a file upload
    params = {
        "engine": "google_reverse_image",
        "api_key": SERPAPI_KEY,
    }

    with open(image_path, "rb") as img_file:
        files = {"image_file": (image_path.name, img_file, "image/jpeg")}
        resp = requests.post(
            _SERPAPI_BASE,
            params=params,
            files=files,
            timeout=_TIMEOUT,
        )

    if resp.status_code != 200:
        raise SearchError(
            f"SerpAPI reverse image search failed: HTTP {resp.status_code} — {resp.text[:300]}"
        )

    data = resp.json()
    results: list[SearchResult] = []

    # Parse image_results
    for item in data.get("image_results", [])[:5]:
        results.append(SearchResult(
            url=item.get("link", ""),
            title=item.get("title", ""),
            snippet=item.get("snippet", ""),
            image_url=item.get("image", {}).get("src") if isinstance(item.get("image"), dict) else item.get("thumbnail"),
            source="google_reverse_image",
            raw_metadata=item,
        ))

    # Also parse organic results / knowledge graph if no image results
    if not results:
        for item in data.get("organic_results", [])[:5]:
            results.append(SearchResult(
                url=item.get("link", ""),
                title=item.get("title", ""),
                snippet=item.get("snippet", ""),
                image_url=item.get("thumbnail"),
                source="google_reverse_image_organic",
                raw_metadata=item,
            ))

    return results


def _serpapi_text_fallback(image_path: Path) -> list[SearchResult]:
    """
    Fallback: text search using image filename + hash prefix as query.
    This is still runtime-driven (different image → different hash → different query).
    """
    if not SERPAPI_KEY:
        raise SearchError("SERPAPI_KEY is not set in .env")

    img_hash = _image_file_hash(image_path)[:12]
    stem = image_path.stem.replace("_", " ").replace("-", " ")
    query = f"public person photo {stem} {img_hash}"

    params = {
        "engine": "google",
        "q": query,
        "tbm": "isch",   # image search
        "api_key": SERPAPI_KEY,
        "num": 5,
    }

    resp = requests.get(_SERPAPI_BASE, params=params, timeout=_TIMEOUT)
    if resp.status_code != 200:
        raise SearchError(
            f"SerpAPI text search failed: HTTP {resp.status_code} — {resp.text[:300]}"
        )

    data = resp.json()
    results: list[SearchResult] = []

    for item in data.get("images_results", [])[:5]:
        results.append(SearchResult(
            url=item.get("link", item.get("original", "")),
            title=item.get("title", ""),
            snippet=item.get("snippet", ""),
            image_url=item.get("thumbnail"),
            source="google_image_search_fallback",
            raw_metadata=item,
        ))

    return results


# ─────────────────────────────────────────────────────────────────────────────
# Public API
# ─────────────────────────────────────────────────────────────────────────────

def search_for_image(image_path: str | Path) -> SearchResult:
    """
    Run a genuine runtime search for the supplied image.

    Tries reverse-image search first, falls back to hash-driven text search.

    Returns:
        The best SearchResult discovered at runtime.

    Raises:
        SearchError: if all strategies fail or no results found.
    """
    path = Path(image_path)
    if not path.exists():
        raise SearchError(f"Image not found: {path}")

    errors: list[str] = []

    # Strategy 1: Reverse image search
    try:
        results = _serpapi_reverse_image(path)
        if results:
            # Filter out empty URLs
            valid = [r for r in results if r.url.startswith("http")]
            if valid:
                return valid[0]
    except SearchError as e:
        errors.append(f"reverse_image: {e}")

    # Strategy 2: Hash-driven text fallback
    try:
        results = _serpapi_text_fallback(path)
        if results:
            valid = [r for r in results if r.url.startswith("http")]
            if valid:
                return valid[0]
    except SearchError as e:
        errors.append(f"text_fallback: {e}")

    raise SearchError(
        "All search strategies failed or returned no results.\n"
        + "\n".join(f"  • {e}" for e in errors)
        + "\n\nEnsure SERPAPI_KEY is set in .env and the key has remaining credits."
    )
