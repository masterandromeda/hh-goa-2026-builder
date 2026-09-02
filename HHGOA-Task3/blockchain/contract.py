"""
contract.py — Minimal ABI and contract interaction helpers.

The ContentVerifier ABI is embedded here so no external JSON file is needed.
"""

from __future__ import annotations

import os
from dotenv import load_dotenv
from web3 import Web3
try:
    from web3.middleware import ExtraDataToPOAMiddleware
except ImportError:
    from web3.middleware import geth_poa_middleware as ExtraDataToPOAMiddleware  # type: ignore

load_dotenv()

# ── ABI (only the functions we call) ─────────────────────────────────────────
CONTENT_VERIFIER_ABI: list[dict] = [
    {
        "inputs": [{"internalType": "bytes32", "name": "fingerprint", "type": "bytes32"}],
        "name": "record",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function",
    },
    {
        "inputs": [{"internalType": "bytes32", "name": "fingerprint", "type": "bytes32"}],
        "name": "exists",
        "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
        "stateMutability": "view",
        "type": "function",
    },
    {
        "inputs": [{"internalType": "bytes32", "name": "fingerprint", "type": "bytes32"}],
        "name": "getTimestamp",
        "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "stateMutability": "view",
        "type": "function",
    },
    {
        "inputs": [{"internalType": "bytes32", "name": "fingerprint", "type": "bytes32"}],
        "name": "getSubmitter",
        "outputs": [{"internalType": "address", "name": "", "type": "address"}],
        "stateMutability": "view",
        "type": "function",
    },
    # Events
    {
        "anonymous": False,
        "inputs": [
            {"indexed": True, "internalType": "bytes32", "name": "fingerprint", "type": "bytes32"},
            {"indexed": True, "internalType": "address", "name": "submitter", "type": "address"},
            {"indexed": False, "internalType": "uint256", "name": "timestamp", "type": "uint256"},
        ],
        "name": "FingerprintRecorded",
        "type": "event",
    },
]


class BlockchainError(Exception):
    """Raised for blockchain interaction failures."""


def _hex_to_bytes32(sha256_hex: str) -> bytes:
    """Convert a 64-char hex string to a 32-byte value."""
    return bytes.fromhex(sha256_hex)


def get_web3() -> Web3:
    """Return a connected Web3 instance for the configured RPC."""
    rpc_url = os.getenv("RPC_URL", "")
    if not rpc_url:
        raise BlockchainError("RPC_URL is not set in .env")

    w3 = Web3(Web3.HTTPProvider(rpc_url, request_kwargs={"timeout": 30}))

    # Polygon (and most PoA chains) need this middleware
    w3.middleware_onion.inject(ExtraDataToPOAMiddleware, layer=0)

    if not w3.is_connected():
        raise BlockchainError(
            f"Cannot connect to RPC: {rpc_url}\n"
            "Check your internet connection and RPC_URL in .env"
        )
    return w3


def get_contract(w3: Web3):
    """Return the ContentVerifier contract instance."""
    address = os.getenv("CONTRACT_ADDRESS", "")
    if not address:
        raise BlockchainError("CONTRACT_ADDRESS is not set in .env")

    try:
        checksum = Web3.to_checksum_address(address)
    except Exception:
        raise BlockchainError(f"CONTRACT_ADDRESS is not a valid Ethereum address: {address}")

    return w3.eth.contract(address=checksum, abi=CONTENT_VERIFIER_ABI)
