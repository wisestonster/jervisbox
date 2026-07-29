// Client-side Merkle root — same pairwise keccak256 folding algorithm as
// server/src/chain.js so the two independently arrive at the same root.
function merkleRoot(leaves) {
  const { keccak256, concat, ZeroHash } = window.ethers;
  if (!leaves.length) return ZeroHash;
  let level = leaves;
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i];
      const right = i + 1 < level.length ? level[i + 1] : level[i];
      next.push(keccak256(concat([left, right])));
    }
    level = next;
  }
  return level[0];
}

// Pure-JS content hash (no browser SubtleCrypto, so no "secure context"
// requirement — works over plain http/IP/tunnel URLs, unlike crypto.subtle).
// This is the value anyone can reproduce later from the original file alone,
// with no wallet involved — that's what makes "verify with the original
// video/image" possible.
async function contentHash(file) {
  const { keccak256 } = window.ethers;
  const buf = await file.arrayBuffer();
  return keccak256(new Uint8Array(buf));
}

// Proves a file with the connected wallet: sign the content hash so anyone
// can later recover the signer's address from (hash, signature) via
// ecrecover — proving *who* vouched for this exact content — without ever
// needing the private key. Unlike an earlier version of this function, the
// hash itself is the plain content hash (not re-hashed with the signature),
// so it still doubles as the anyone-can-rehash-and-compare content proof;
// the signature is carried alongside as separate authorship evidence.
async function walletSignFile(file, signer) {
  const hash = await contentHash(file);
  const signature = await signer.signMessage(window.ethers.getBytes(hash));
  return { hash, signature };
}

window.merkleRoot = merkleRoot;
window.contentHash = contentHash;
window.walletSignFile = walletSignFile;
