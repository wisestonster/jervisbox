const fs = require('fs');
const path = require('path');
const { JsonRpcProvider, Contract, Wallet, keccak256, concat, toUtf8String, parseEther, ZeroHash } = require('ethers');

const RPC_URL = process.env.RPC_URL;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const FAUCET_PRIVATE_KEY = process.env.FAUCET_PRIVATE_KEY;
const ABI_PATH = path.join(__dirname, 'chain', 'ProofRegistry.abi.json');

let provider = null;
let contract = null;
let faucetWallet = null;

function isConfigured() {
  return Boolean(RPC_URL && CONTRACT_ADDRESS && fs.existsSync(ABI_PATH));
}

// Only ever set for the local Hardhat network (see contracts/scripts/deploy.js) —
// there is deliberately no equivalent for real Amoy, so a faucet can't drain a
// real funded key just because it happens to be reachable from the server.
function isFaucetAvailable() {
  return isConfigured() && Boolean(FAUCET_PRIVATE_KEY);
}

function getProvider() {
  if (!provider) provider = new JsonRpcProvider(RPC_URL);
  return provider;
}

async function sendFaucetFunds(toAddress) {
  if (!isFaucetAvailable()) throw new Error('Faucet is only available on the local test network.');
  if (!faucetWallet) faucetWallet = new Wallet(FAUCET_PRIVATE_KEY, getProvider());
  const tx = await faucetWallet.sendTransaction({ to: toAddress, value: parseEther('5') });
  const receipt = await tx.wait();
  return receipt.hash;
}

function getContract() {
  if (!contract) {
    const abi = JSON.parse(fs.readFileSync(ABI_PATH, 'utf8'));
    contract = new Contract(CONTRACT_ADDRESS, abi, getProvider());
  }
  return contract;
}

// Same pairwise-keccak256 folding algorithm the frontend runs client-side
// (components/merkle.js) over the same ordered list of event hashes — kept
// identical on purpose so the server can independently recompute a project's
// root instead of trusting whatever the client submits.
function merkleRoot(leaves) {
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

// Fetches the transaction receipt for `txHash`, confirms it emitted a
// `Sealed` event on our contract whose root/project-id match what's being
// claimed. Used both when a seal is first submitted and again later by
// /api/verify as a live "cross-check the ledger against the chain" step.
async function confirmSealedOnChain({ txHash, expectedRoot, expectedProjectId }) {
  if (!isConfigured()) {
    return { ok: false, error: 'Chain is not configured on the server yet (missing CONTRACT_ADDRESS/RPC_URL in server/.env).' };
  }
  const prov = getProvider();
  const receipt = await prov.getTransactionReceipt(txHash);
  if (!receipt || receipt.status !== 1) {
    return { ok: false, error: 'Transaction not found or not yet confirmed.' };
  }

  const c = getContract();
  const sealedLog = receipt.logs
    .filter((log) => log.address.toLowerCase() === CONTRACT_ADDRESS.toLowerCase())
    .map((log) => {
      try {
        return c.interface.parseLog(log);
      } catch (e) {
        return null;
      }
    })
    .find((parsed) => parsed && parsed.name === 'Sealed');

  if (!sealedLog) return { ok: false, error: 'No Sealed event from our contract in that transaction.' };

  const onChainRoot = sealedLog.args.root;
  let onChainProjectId;
  try {
    onChainProjectId = toUtf8String(sealedLog.args.meta);
  } catch (e) {
    return { ok: false, error: 'Could not decode project id from on-chain meta.' };
  }

  if (onChainRoot.toLowerCase() !== expectedRoot.toLowerCase()) {
    return { ok: false, error: 'On-chain root does not match the submitted Merkle root.' };
  }
  if (onChainProjectId !== expectedProjectId) {
    return { ok: false, error: 'On-chain project id does not match this project.' };
  }

  return {
    ok: true,
    author: sealedLog.args.author,
    timestamp: Number(sealedLog.args.timestamp),
    blockNumber: receipt.blockNumber,
  };
}

module.exports = {
  isConfigured,
  isFaucetAvailable,
  getProvider,
  getContract,
  merkleRoot,
  confirmSealedOnChain,
  sendFaucetFunds,
};
