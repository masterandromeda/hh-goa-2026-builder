"""
hashing.py — Deterministic SHA-256 content fingerprinting.

Rules:
  - Downloading the raw image bytes produces a stable hash
    (same content → same hash, regardless of filename).
  - If the image URL cannot be fetched, a canonicalized JSON of
    the metadata fields is hashed instead.
  - The source URL is stored separately and is NOT part of the hash.
"""

from __future__ import annotations

import hashlib
import json
import time
from dataclasses import dataclass
from typing import Optional

import requests

_TIMEOUT = 20  # seconds


@dataclass
class Fingerprint:
    """SHA-256 fingerprint of discovered web content."""
    sha256: str               # 64-char hex string
    source_url: str           # original URL (not hashed)
    method: str               # "image_bytes" | "metadata_canonical"
    content_length: int       # bytes hashed


def _sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _canonicalize_metadata(url: str, title: str, snippet: str) -> bytes:
    """
    Build a deterministic UTF-8 JSON blob from content metadata.
    Keys are sorted; whitespace is minimal.
    """
    doc = {
        "snippet": snippet.strip(),
        "title": title.strip(),
        "url": url.strip(),
    }
    return json.dumps(doc, ensure_ascii=False, separators=(",", ":"), sort_keys=True).encode("utf-8")


def fingerprint_result(
    source_url: str,
    title: str = "",
    snippet: str = "",
    image_url: Optional[str] = None,
) -> Fingerprint:
    """
    Create a SHA-256 fingerprint for a discovered web result.

    Preference:
      1. Download image_url bytes → hash those (stable, content-based).
      2. Hash canonicalized metadata (title + snippet + url).

    Args:
        source_url:  The page/result URL (stored, not hashed).
        title:       Page title.
        snippet:     Description or snippet text.
        image_url:   Direct URL to an image asset to download and hash.

    Returns:
        Fingerprint dataclass.
    """
    # ── Strategy 1: hash the raw image bytes ──────────────────────────────
    if image_url and image_url.startswith("http"):
        try:
            resp = requests.get(image_url, timeout=_TIMEOUT, stream=True)
            resp.raise_for_status()
            content_type = resp.headers.get("Content-Type", "")
            if "image" in content_type or len(resp.content) > 1000:
                data = resp.content
                return Fingerprint(
                    sha256=_sha256_bytes(data),
                    source_url=source_url,
                    method="image_bytes",
                    content_length=len(data),
                )
        except Exception:
            pass  # fall through to metadata strategy

    # ── Strategy 2: hash canonicalized metadata ───────────────────────────
    data = _canonicalize_metadata(source_url, title, snippet)
    return Fingerprint(
        sha256=_sha256_bytes(data),
        source_url=source_url,
        method="metadata_canonical",
        content_length=len(data),
    )
