"""
face_engine.py — Face detection and encoding using InsightFace.

Uses the buffalo_sc (small/CPU-friendly) model pack.
Returns a 512-dim float32 embedding for the largest detected face.
"""

from __future__ import annotations

import io
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

import numpy as np

# Lazy imports so we can surface helpful errors if deps are missing
try:
    import cv2
except ImportError as exc:
    raise ImportError("opencv-python is required: pip install opencv-python") from exc

try:
    from insightface.app import FaceAnalysis
except ImportError as exc:
    raise ImportError(
        "insightface is required: pip install insightface onnxruntime"
    ) from exc


@dataclass
class FaceResult:
    """Result returned by the face engine."""
    embedding: np.ndarray          # 512-dim float32 vector
    bbox: tuple[int, int, int, int]  # (x1, y1, x2, y2)
    confidence: float
    face_count: int                # total faces found in image


class FaceEngineError(Exception):
    """Raised when face processing fails."""


_APP: Optional[FaceAnalysis] = None


def _get_app() -> FaceAnalysis:
    """Return a lazily-initialised InsightFace app (singleton)."""
    global _APP
    if _APP is None:
        # buffalo_sc: fast CPU model, good enough for hackathon demos
        _APP = FaceAnalysis(
            name="buffalo_sc",
            providers=["CPUExecutionProvider"],
        )
        _APP.prepare(ctx_id=0, det_size=(640, 640))
    return _APP


def encode_face(image_path: str | Path) -> FaceResult:
    """
    Detect and encode the most prominent face in an image.

    Args:
        image_path: Path to a local image file (JPEG/PNG/BMP/WEBP).

    Returns:
        FaceResult with the 512-dim embedding and metadata.

    Raises:
        FaceEngineError: for no face, invalid image, or I/O errors.
    """
    path = Path(image_path)
    if not path.exists():
        raise FaceEngineError(f"Image file not found: {path}")

    # Read with OpenCV (BGR)
    img_bgr = cv2.imread(str(path))
    if img_bgr is None:
        raise FaceEngineError(
            f"Could not decode image '{path}'. "
            "Ensure it is a valid JPEG, PNG, BMP, or WEBP file."
        )

    app = _get_app()
    faces = app.get(img_bgr)

    if len(faces) == 0:
        raise FaceEngineError(
            "No face detected in the supplied image. "
            "Try a clearer, front-facing photo with good lighting."
        )

    # Pick the face with the largest bounding-box area
    def _area(f) -> int:
        x1, y1, x2, y2 = f.bbox.astype(int)
        return (x2 - x1) * (y2 - y1)

    primary = max(faces, key=_area)

    if primary.normed_embedding is None:
        raise FaceEngineError(
            "InsightFace returned a face detection without an embedding. "
            "Ensure the buffalo_sc model pack is fully downloaded."
        )

    x1, y1, x2, y2 = primary.bbox.astype(int)
    confidence = float(primary.det_score)

    return FaceResult(
        embedding=primary.normed_embedding.copy(),
        bbox=(x1, y1, x2, y2),
        confidence=confidence,
        face_count=len(faces),
    )


def embedding_to_hex(embedding: np.ndarray) -> str:
    """Convert a float32 embedding to a compact hex string (for display)."""
    return embedding.tobytes().hex()[:64] + "..."
