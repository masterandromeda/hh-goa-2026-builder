// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title  ContentVerifier
 * @notice Stores SHA-256 content fingerprints on-chain with timestamps.
 *         Minimal contract for hackathon use — Polygon Amoy testnet.
 *
 * Deploy cost: ~150k gas on Amoy (essentially free with testnet MATIC).
 *
 * Usage:
 *   record(bytes32 fingerprint)  — store a new fingerprint
 *   exists(bytes32 fingerprint)  — check if a fingerprint is stored
 *   getTimestamp(bytes32)        — retrieve the block timestamp when stored
 *   getSubmitter(bytes32)        — retrieve the address that submitted it
 */
contract ContentVerifier {

    // fingerprint → unix timestamp when recorded (0 = not stored)
    mapping(bytes32 => uint256) public timestamps;

    // fingerprint → address that submitted it
    mapping(bytes32 => address) public submitters;

    // ── Events ────────────────────────────────────────────────────────────

    event FingerprintRecorded(
        bytes32 indexed fingerprint,
        address indexed submitter,
        uint256 timestamp
    );

    // ── Errors ────────────────────────────────────────────────────────────

    error AlreadyRecorded(bytes32 fingerprint);

    // ── State-changing functions ──────────────────────────────────────────

    /**
     * @notice Store a new SHA-256 fingerprint.
     * @param  fingerprint  The 32-byte SHA-256 hash of the content.
     */
    function record(bytes32 fingerprint) external {
        // Prevent accidental duplicates (zero bytes = unset)
        if (timestamps[fingerprint] != 0) {
            revert AlreadyRecorded(fingerprint);
        }

        timestamps[fingerprint] = block.timestamp;
        submitters[fingerprint] = msg.sender;

        emit FingerprintRecorded(fingerprint, msg.sender, block.timestamp);
    }

    // ── View functions ────────────────────────────────────────────────────

    /**
     * @notice Returns true if the fingerprint has been recorded.
     */
    function exists(bytes32 fingerprint) external view returns (bool) {
        return timestamps[fingerprint] != 0;
    }

    /**
     * @notice Returns the block timestamp when the fingerprint was stored.
     *         Returns 0 if not stored.
     */
    function getTimestamp(bytes32 fingerprint) external view returns (uint256) {
        return timestamps[fingerprint];
    }

    /**
     * @notice Returns the address that originally submitted the fingerprint.
     *         Returns address(0) if not stored.
     */
    function getSubmitter(bytes32 fingerprint) external view returns (address) {
        return submitters[fingerprint];
    }
}
