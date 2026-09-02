"""
test_hashing.py — Unit tests for the SHA-256 fingerprinting module.

These tests use only mock/deterministic data (no network calls).
"""

import json

import pytest

from utils.hashing import Fingerprint, _canonicalize_metadata, _sha256_bytes, fingerprint_result


# ── _sha256_bytes ──────────────────────────────────────────────────────────


def test_sha256_bytes_deterministic():
    data = b"hello sentinel verify"
    h1 = _sha256_bytes(data)
    h2 = _sha256_bytes(data)
    assert h1 == h2
    assert len(h1) == 64  # 256 bits → 64 hex chars


def test_sha256_bytes_known_value():
    # echo -n "abc" | sha256sum → ba7816bf...
    assert _sha256_bytes(b"abc").startswith("ba7816bf")


def test_sha256_bytes_different_inputs_different_hashes():
    assert _sha256_bytes(b"aaa") != _sha256_bytes(b"bbb")


# ── _canonicalize_metadata ─────────────────────────────────────────────────


def test_canonicalize_metadata_is_deterministic():
    b1 = _canonicalize_metadata("https://example.com", "Title A", "Snippet A")
    b2 = _canonicalize_metadata("https://example.com", "Title A", "Snippet A")
    assert b1 == b2


def test_canonicalize_metadata_keys_sorted():
    raw = _canonicalize_metadata("https://x.com", "T", "S")
    doc = json.loads(raw.decode("utf-8"))
    assert list(doc.keys()) == sorted(doc.keys()), "Keys must be sorted for determinism"


def test_canonicalize_metadata_different_inputs_different_bytes():
    b1 = _canonicalize_metadata("https://a.com", "A", "X")
    b2 = _canonicalize_metadata("https://b.com", "B", "Y")
    assert b1 != b2


def test_canonicalize_metadata_whitespace_stripped():
    b1 = _canonicalize_metadata("https://example.com  ", "  Title  ", "  Snippet  ")
    b2 = _canonicalize_metadata("https://example.com", "Title", "Snippet")
    assert b1 == b2


# ── fingerprint_result (metadata path — no network) ───────────────────────


def test_fingerprint_result_metadata_fallback(monkeypatch):
    """When image_url is None, should hash metadata deterministically."""
    fp = fingerprint_result(
        source_url="https://example.com/page",
        title="Test Title",
        snippet="Test snippet text",
        image_url=None,
    )
    assert isinstance(fp, Fingerprint)
    assert fp.method == "metadata_canonical"
    assert len(fp.sha256) == 64
    assert fp.source_url == "https://example.com/page"
    assert fp.content_length > 0


def test_fingerprint_result_metadata_same_inputs_same_hash():
    fp1 = fingerprint_result("https://x.com", "T", "S", None)
    fp2 = fingerprint_result("https://x.com", "T", "S", None)
    assert fp1.sha256 == fp2.sha256


def test_fingerprint_result_metadata_different_inputs_different_hash():
    fp1 = fingerprint_result("https://a.com", "AA", "SS", None)
    fp2 = fingerprint_result("https://b.com", "BB", "XX", None)
    assert fp1.sha256 != fp2.sha256


def test_fingerprint_result_bad_image_url_falls_back(monkeypatch, requests_mock):
    """If the image URL 404s, should fall back to metadata hash."""
    requests_mock.get("https://bad.example.com/img.jpg", status_code=404)
    fp = fingerprint_result(
        source_url="https://example.com",
        title="Title",
        snippet="Snippet",
        image_url="https://bad.example.com/img.jpg",
    )
    assert fp.method == "metadata_canonical"
    assert len(fp.sha256) == 64
