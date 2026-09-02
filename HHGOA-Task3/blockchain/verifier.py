"""
verifier.py — Blockchain record submission and verification.

Handles:
  - submitting a SHA-256 fingerprint to ContentVerifier
  - retrieving the on-chain record
  - comparing local vs on-chain fingerprint
"""

from __future__ import annotations

import os
import time
from dataclasses import dataclass
from typing import Optional

from dotenv import load_dotenv
from web3 import Web3

from blockchain.contract import BlockchainError, _hex_to_bytes32, get_contract, get_web3

load_dotenv()

_POLL_INTERVAL = 3    # seconds between receipt polls
_MAX_WAIT = 120       # seconds to wait for transaction confirmation


@dataclass
class SubmitResult:
    tx_hash: str
    block_number: int
    gas_used: int


@dataclass
class VerifyResult:
    local_hash: str
    onchain_hash: Optional[str]   # None if not found on chain
    on_chain_timestamp: int        # unix timestamp (0 = not found)
    submitter: str
    verified: bool
    error: Optional[str] = None


def _private_key() -> str:
    key = os.getenv("PRIVATE_KEY", "")
    if not key:
        raise BlockchainError("PRIVATE_KEY is not set in .env")
    if key.startswith("0x"):
        return key
    return "0x" + key


def submit_fingerprint(sha256_hex: str) -> SubmitResult:
    """
    Submit a SHA-256 fingerprint to ContentVerifier.record() on-chain.

    Args:
        sha256_hex: 64-character hex string (no 0x prefix).

    Returns:
        SubmitResult with tx hash and confirmation data.

    Raises:
        BlockchainError on any failure.
    """
    w3 = get_web3()
    contract = get_contract(w3)
    private_key = _private_key()

    account = w3.eth.account.from_key(private_key)
    sender = account.address

    fp_bytes = _hex_to_bytes32(sha256_hex)

    # Check if already recorded (avoids wasting gas on a revert)
    try:
        already = contract.functions.exists(fp_bytes).call()
        if already:
            # Fetch existing record data for display
            ts = contract.functions.getTimestamp(fp_bytes).call()
            sub = contract.functions.getSubmitter(fp_bytes).call()
            raise BlockchainError(
                f"Fingerprint already recorded on-chain.\n"
                f"  Block timestamp: {ts}\n"
                f"  Submitter: {sub}\n"
                "Use --skip-submit flag to skip submission and go straight to verification."
            )
    except BlockchainError:
        raise
    except Exception as e:
        raise BlockchainError(f"Failed to check if fingerprint exists: {e}") from e

    # Build transaction
    try:
        nonce = w3.eth.get_transaction_count(sender)
        chain_id = int(os.getenv("CHAIN_ID", w3.eth.chain_id))

        tx = contract.functions.record(fp_bytes).build_transaction({
            "from": sender,
            "nonce": nonce,
            "chainId": chain_id,
            "gas": 100_000,
            "gasPrice": w3.eth.gas_price,
        })

        signed = w3.eth.account.sign_transaction(tx, private_key=private_key)
        tx_hash = w3.eth.send_raw_transaction(signed.raw_transaction)
    except BlockchainError:
        raise
    except Exception as e:
        raise BlockchainError(f"Failed to send transaction: {e}") from e

    # Wait for receipt
    deadline = time.time() + _MAX_WAIT
    while time.time() < deadline:
        try:
            receipt = w3.eth.get_transaction_receipt(tx_hash)
            if receipt is not None:
                if receipt["status"] == 0:
                    raise BlockchainError(
                        f"Transaction reverted (status=0). TX: {tx_hash.hex()}"
                    )
                return SubmitResult(
                    tx_hash=tx_hash.hex(),
                    block_number=receipt["blockNumber"],
                    gas_used=receipt["gasUsed"],
                )
        except BlockchainError:
            raise
        except Exception:
            pass
        time.sleep(_POLL_INTERVAL)

    raise BlockchainError(
        f"Transaction not confirmed within {_MAX_WAIT}s. TX: {tx_hash.hex()}\n"
        "Check the Amoy explorer: https://amoy.polygonscan.com/"
    )


def verify_fingerprint(sha256_hex: str) -> VerifyResult:
    """
    Retrieve the on-chain record and compare with the local hash.

    Args:
        sha256_hex: 64-char hex string to verify.

    Returns:
        VerifyResult.
    """
    w3 = get_web3()
    contract = get_contract(w3)
    fp_bytes = _hex_to_bytes32(sha256_hex)

    try:
        on_chain_ts = contract.functions.getTimestamp(fp_bytes).call()
        submitter = contract.functions.getSubmitter(fp_bytes).call()
        found = on_chain_ts != 0
    except Exception as e:
        return VerifyResult(
            local_hash=sha256_hex,
            onchain_hash=None,
            on_chain_timestamp=0,
            submitter="",
            verified=False,
            error=str(e),
        )

    if not found:
        return VerifyResult(
            local_hash=sha256_hex,
            onchain_hash=None,
            on_chain_timestamp=0,
            submitter="",
            verified=False,
            error="Fingerprint not found on-chain.",
        )

    # The contract stores only the mapping key; the on-chain hash IS the key
    # we queried → if getTimestamp != 0, the exact hash is confirmed.
    return VerifyResult(
        local_hash=sha256_hex,
        onchain_hash=sha256_hex,   # confirmed by existence check
        on_chain_timestamp=on_chain_ts,
        submitter=submitter,
        verified=True,
    )
