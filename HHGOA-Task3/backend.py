"""
backend.py — FastAPI backend for SENTINEL VERIFY

Serves the pipeline as a Server-Sent Events (SSE) stream to the Next.js frontend.

Run with:
    python backend.py

Or:
    uvicorn backend:app --host 0.0.0.0 --port 8000 --reload
"""

from __future__ import annotations

import asyncio
import io
import json
import os
import tempfile
import time
from pathlib import Path
from typing import AsyncGenerator

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

load_dotenv()

app = FastAPI(title="Sentinel Verify Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)


def _sse(obj: dict) -> str:
    return f"data: {json.dumps(obj)}\n\n"


async def _pipeline(image_path: Path, skip_submit: bool) -> AsyncGenerator[str, None]:
    """
    Run the full pipeline, yielding SSE events at each stage.
    All processing is done in executor threads to avoid blocking the event loop.
    """
    loop = asyncio.get_event_loop()

    # ─── Stage 1+2: Face detection & encoding ────────────────────────────
    yield _sse({"stage": "face_detect"})
    await asyncio.sleep(0)

    try:
        from face.face_engine import encode_face, embedding_to_hex, FaceEngineError

        def _run_face():
            return encode_face(image_path)

        face_result = await loop.run_in_executor(None, _run_face)
    except Exception as e:
        yield _sse({"stage": "error", "error": f"Face detection failed: {e}"})
        return

    yield _sse({
        "stage": "face_encode",
        "face": {
            "detected": True,
            "faceCount": face_result.face_count,
            "confidence": round(float(face_result.confidence), 4),
            "bbox": list(map(int, face_result.bbox)),
            "embeddingPreview": embedding_to_hex(face_result.embedding),
        },
    })
    await asyncio.sleep(0.1)

    # ─── Stage 3: Web search ──────────────────────────────────────────────
    yield _sse({"stage": "web_search"})
    await asyncio.sleep(0)

    try:
        from search.web_search import search_for_image, SearchError

        def _run_search():
            return search_for_image(image_path)

        sr = await loop.run_in_executor(None, _run_search)
    except Exception as e:
        yield _sse({"stage": "error", "error": f"Web search failed: {e}"})
        return

    yield _sse({
        "stage": "content_found",
        "search": {
            "url": sr.url,
            "title": sr.title,
            "snippet": sr.snippet,
            "imageUrl": sr.image_url,
            "source": sr.source,
        },
    })
    await asyncio.sleep(0.1)

    # ─── Stage 4: Fingerprint ─────────────────────────────────────────────
    yield _sse({"stage": "fingerprint"})
    await asyncio.sleep(0)

    try:
        from utils.hashing import fingerprint_result

        def _run_fp():
            return fingerprint_result(
                source_url=sr.url,
                title=sr.title,
                snippet=sr.snippet,
                image_url=sr.image_url,
            )

        fp = await loop.run_in_executor(None, _run_fp)
    except Exception as e:
        yield _sse({"stage": "error", "error": f"Fingerprinting failed: {e}"})
        return

    yield _sse({
        "stage": "fingerprint",
        "fingerprint": {
            "sha256": fp.sha256,
            "method": fp.method,
            "contentLength": fp.content_length,
            "sourceUrl": fp.source_url,
        },
    })
    await asyncio.sleep(0.1)

    # ─── Stage 5: Blockchain submission ──────────────────────────────────
    yield _sse({"stage": "blockchain"})
    await asyncio.sleep(0)

    if not skip_submit:
        try:
            from blockchain.verifier import submit_fingerprint

            def _run_submit():
                return submit_fingerprint(fp.sha256)

            sub = await loop.run_in_executor(None, _run_submit)
        except Exception as e:
            yield _sse({"stage": "error", "error": f"Blockchain submission failed: {e}"})
            return

        contract_address = os.getenv("CONTRACT_ADDRESS", "")
        yield _sse({
            "stage": "blockchain",
            "blockchain": {
                "txHash": sub.tx_hash,
                "blockNumber": sub.block_number,
                "gasUsed": sub.gas_used,
                "network": "Polygon Amoy",
                "contractAddress": contract_address,
            },
        })
    else:
        # skip_submit: still report contract info, no tx
        yield _sse({
            "stage": "blockchain",
            "blockchain": {
                "txHash": "(skipped)",
                "blockNumber": 0,
                "gasUsed": 0,
                "network": "Polygon Amoy",
                "contractAddress": os.getenv("CONTRACT_ADDRESS", ""),
            },
        })

    await asyncio.sleep(0.1)

    # ─── Stage 6: Verify ─────────────────────────────────────────────────
    yield _sse({"stage": "verify"})
    await asyncio.sleep(0)

    try:
        from blockchain.verifier import verify_fingerprint

        def _run_verify():
            return verify_fingerprint(fp.sha256)

        ver = await loop.run_in_executor(None, _run_verify)
    except Exception as e:
        yield _sse({"stage": "error", "error": f"Verification failed: {e}"})
        return

    yield _sse({
        "stage": "verify",
        "verify": {
            "localHash": ver.local_hash,
            "onchainHash": ver.onchain_hash,
            "onChainTimestamp": ver.on_chain_timestamp,
            "submitter": ver.submitter,
            "verified": ver.verified,
            "error": ver.error,
        },
    })

    yield _sse({"stage": "done"})


@app.post("/api/verify/stream")
async def verify_stream(
    image: UploadFile = File(...),
    skip_submit: str = Form("false"),
):
    """Stream the pipeline result as SSE."""
    skip = skip_submit.lower() == "true"

    # Save uploaded image to a temp file
    suffix = Path(image.filename or "upload.jpg").suffix or ".jpg"
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix, dir="data")
    try:
        content = await image.read()
        tmp.write(content)
        tmp.flush()
        tmp_path = Path(tmp.name)
    finally:
        tmp.close()

    async def generate():
        try:
            async for chunk in _pipeline(tmp_path, skip):
                yield chunk
        finally:
            try:
                tmp_path.unlink(missing_ok=True)
            except Exception:
                pass

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/health")
async def health():
    return {"status": "ok", "service": "sentinel-verify"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend:app", host="0.0.0.0", port=8000, reload=True)
