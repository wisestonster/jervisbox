// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @notice Minimal on-chain anchor for JervisBox proof-of-process records.
/// The contract stores no state beyond emitting an event — the JervisBox
/// backend indexes `Sealed` logs to reconcile on-chain commits with the
/// off-chain project/event ledger kept in SQLite.
contract ProofRegistry {
    event Sealed(address indexed author, bytes32 indexed root, bytes meta, uint256 timestamp);

    /// @param root Merkle root of the sha256 hashes of every event in the project.
    /// @param meta Arbitrary small payload (JervisBox encodes the UTF-8 project id here)
    ///             so the emitted log alone is enough to reconcile with the off-chain record.
    function seal(bytes32 root, bytes calldata meta) external {
        emit Sealed(msg.sender, root, meta, block.timestamp);
    }
}
