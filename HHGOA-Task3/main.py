"""
main.py — SENTINEL VERIFY CLI
HH GOA 2026 — Face Identification & Blockchain Verification

Usage:
    python main.py --image path/to/face.jpg
    python main.py --image path/to/face.jpg --skip-submit
    python main.py --help
"""

from __future__ import annotations

import argparse
import sys
import time
from datetime import datetime
from pathlib import Path

from dotenv import load_dotenv
from rich.console import Console
from rich.panel import Panel
from rich.rule import Rule
from rich.text import Text

load_dotenv()

console = Console()

BANNER = """
[bold cyan]  ███████╗███████╗███╗   ██╗████████╗██╗███╗   ██╗███████╗██╗     
  ██╔════╝██╔════╝████╗  ██║╚══██╔══╝██║████╗  ██║██╔════╝██║     
  ███████╗█████╗  ██╔██╗ ██║   ██║   ██║██╔██╗ ██║█████╗  ██║     
  ╚════██║██╔══╝  ██║╚██╗██║   ██║   ██║██║╚██╗██║██╔══╝  ██║     
  ███████║███████╗██║ ╚████║   ██║   ██║██║ ╚████║███████╗███████╗
  ╚══════╝╚══════╝╚═╝  ╚═══╝   ╚═╝   ╚═╝╚═╝  ╚═══╝╚══════╝╚══════╝[/bold cyan]
                                                    
[bold white]           VERIFY[/bold white]  [dim]— HH GOA 2026  •  Task 3[/dim]
"""


def _step(n: int, total: int, label: str) -> None:
    console.print(f"\n[bold white][{n}/{total}][/bold white] [cyan]{label}[/cyan]")


def _ok(msg: str) -> None:
    console.print(f"  [bold green]✓[/bold green]  {msg}")


def _warn(msg: str) -> None:
    console.print(f"  [bold yellow]⚠[/bold yellow]  {msg}")


def _err(msg: str) -> None:
    console.print(f"  [bold red]✗[/bold red]  {msg}")


def _info(label: str, value: str) -> None:
    console.print(f"     [dim]{label}:[/dim] [white]{value}[/white]")


def run(image_path: str, skip_submit: bool = False) -> int:
    """
    Execute the full pipeline.
    Returns 0 on success, 1 on failure.
    """
    console.print(BANNER)
    console.rule("[cyan]SENTINEL VERIFY[/cyan]", style="cyan")

    total_steps = 6

    # ─────────────────────────────────────────────────────────────────────
    # Step 1 — Load and validate image
    # ─────────────────────────────────────────────────────────────────────
    _step(1, total_steps, "Loading face image...")

    path = Path(image_path)
    if not path.exists():
        _err(f"File not found: {path}")
        return 1

    _ok(f"Image loaded: [bold]{path.name}[/bold]  ({path.stat().st_size // 1024} KB)")

    # ─────────────────────────────────────────────────────────────────────
    # Step 2 — Face detection and encoding
    # ─────────────────────────────────────────────────────────────────────
    _step(2, total_steps, "Detecting and encoding face...")

    try:
        from face.face_engine import FaceEngineError, encode_face, embedding_to_hex
        result = encode_face(path)
    except FaceEngineError as e:
        _err(str(e))
        return 1
    except Exception as e:
        _err(f"Unexpected face engine error: {e}")
        return 1

    if result.face_count > 1:
        _warn(f"{result.face_count} faces detected — using largest (most prominent)")
    _ok("Face detected")
    _info("Bounding box", str(result.bbox))
    _info("Confidence",   f"{result.confidence:.4f}")
    _ok("Face encoding generated")
    _info("Embedding (preview)", embedding_to_hex(result.embedding))

    # ─────────────────────────────────────────────────────────────────────
    # Step 3 — Genuine web / reverse-image search
    # ─────────────────────────────────────────────────────────────────────
    _step(3, total_steps, "Searching public web for matching content...")
    console.print("  [dim]Running genuine runtime search — results are not hardcoded[/dim]")

    try:
        from search.web_search import SearchError, search_for_image
        search_result = search_for_image(path)
    except SearchError as e:
        _err(f"Search failed:\n{e}")
        return 1
    except Exception as e:
        _err(f"Unexpected search error: {e}")
        return 1

    _ok("Genuine search completed")
    _ok("Matching public content discovered")
    _info("Source",  search_result.source)
    _info("Title",   search_result.title or "(no title)")
    _info("Snippet", (search_result.snippet[:120] + "…") if len(search_result.snippet) > 120 else search_result.snippet or "(none)")
    _info("URL",     search_result.url)
    if search_result.image_url:
        _info("Image",  search_result.image_url)

    # ─────────────────────────────────────────────────────────────────────
    # Step 4 — Content fingerprint
    # ─────────────────────────────────────────────────────────────────────
    _step(4, total_steps, "Creating content fingerprint (SHA-256)...")

    try:
        from utils.hashing import fingerprint_result
        fp = fingerprint_result(
            source_url=search_result.url,
            title=search_result.title,
            snippet=search_result.snippet,
            image_url=search_result.image_url,
        )
    except Exception as e:
        _err(f"Fingerprinting failed: {e}")
        return 1

    _ok(f"SHA-256 generated (method: {fp.method})")
    _info("Content bytes hashed", str(fp.content_length))
    console.print(f"\n  [bold white]Source URL:[/bold white]")
    console.print(f"  [cyan]{fp.source_url}[/cyan]")
    console.print(f"\n  [bold white]Content SHA-256:[/bold white]")
    console.print(f"  [bold yellow]{fp.sha256}[/bold yellow]")

    # ─────────────────────────────────────────────────────────────────────
    # Step 5 — Record on blockchain
    # ─────────────────────────────────────────────────────────────────────
    _step(5, total_steps, "Recording fingerprint on blockchain (Polygon Amoy)...")

    if skip_submit:
        _warn("--skip-submit flag set: skipping transaction, going straight to verify")
    else:
        try:
            from blockchain.verifier import submit_fingerprint
            submit_res = submit_fingerprint(fp.sha256)
            _ok("Transaction confirmed!")
            _info("TX hash",     submit_res.tx_hash)
            _info("Block",       str(submit_res.block_number))
            _info("Gas used",    str(submit_res.gas_used))
        except Exception as e:
            _err(f"Blockchain submission failed: {e}")
            return 1

    # ─────────────────────────────────────────────────────────────────────
    # Step 6 — Verify on-chain record
    # ─────────────────────────────────────────────────────────────────────
    _step(6, total_steps, "Re-fetching and verifying on-chain record...")

    try:
        from blockchain.verifier import verify_fingerprint
        ver = verify_fingerprint(fp.sha256)
    except Exception as e:
        _err(f"Verification error: {e}")
        return 1

    # ── Final verification display ────────────────────────────────────────
    console.print()
    console.rule("[bold cyan]BLOCKCHAIN VERIFICATION RESULT[/bold cyan]", style="cyan")

    console.print(f"\n  [bold white]Local SHA-256:[/bold white]")
    console.print(f"  [yellow]{ver.local_hash}[/yellow]")

    console.print(f"\n  [bold white]On-chain SHA-256:[/bold white]")
    onchain_display = ver.onchain_hash if ver.onchain_hash else "[red](not found)[/red]"
    console.print(f"  [yellow]{onchain_display}[/yellow]")

    if ver.on_chain_timestamp:
        ts_human = datetime.utcfromtimestamp(ver.on_chain_timestamp).strftime("%Y-%m-%d %H:%M:%S UTC")
        _info("Recorded at", ts_human)
    if ver.submitter and ver.submitter != "0x" + "0" * 40:
        _info("Submitter",   ver.submitter)

    console.print()
    if ver.verified:
        panel = Panel(
            Text("✓  VERIFIED — CONTENT MATCHES ON-CHAIN RECORD", justify="center", style="bold green"),
            border_style="green",
            padding=(1, 4),
        )
    else:
        msg = ver.error or "Hash mismatch"
        panel = Panel(
            Text(f"✗  VERIFICATION FAILED\n{msg}", justify="center", style="bold red"),
            border_style="red",
            padding=(1, 4),
        )
    console.print(panel)
    console.rule(style="cyan")

    return 0 if ver.verified else 1


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="sentinel-verify",
        description="SENTINEL VERIFY — HH GOA 2026 Face & Blockchain Verifier",
    )
    parser.add_argument(
        "--image", "-i",
        required=True,
        help="Path to the input face image (JPEG/PNG)",
    )
    parser.add_argument(
        "--skip-submit",
        action="store_true",
        default=False,
        help="Skip blockchain submission (useful if fingerprint is already stored)",
    )
    args = parser.parse_args()

    sys.exit(run(args.image, skip_submit=args.skip_submit))


if __name__ == "__main__":
    main()
