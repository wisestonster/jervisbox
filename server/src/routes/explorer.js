const express = require('express');
const { toUtf8String } = require('ethers');
const chain = require('../chain');

// Our contract's only `bytes` field (Sealed.meta) is a UTF-8 project id —
// decode it for readability, falling back to raw hex for anything else.
function decodeArgValue(value, type) {
  if (type === 'bytes') {
    try {
      return toUtf8String(value);
    } catch (e) {
      return value;
    }
  }
  return value?.toString?.() ?? value;
}

const router = express.Router();

function serializeTxSummary(tx) {
  return {
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    value: tx.value.toString(),
    nonce: tx.nonce,
  };
}

// Public — this is a read-only view onto whatever chain the server is
// configured for (local Hardhat by default). Reuses chain.getProvider() so it
// works unmodified if the server is later pointed at real Amoy, though a real
// public explorer (PolygonScan) is obviously the better tool there.
router.get('/blocks', async (req, res) => {
  if (!chain.isConfigured()) return res.status(503).json({ error: 'Chain is not configured on the server yet.' });
  const count = Math.min(Number(req.query.count) || 20, 50);
  const provider = chain.getProvider();
  const latest = await provider.getBlockNumber();

  const numbers = [];
  for (let n = latest; n >= 0 && numbers.length < count; n--) numbers.push(n);

  const blocks = await Promise.all(
    numbers.map(async (n) => {
      const block = await provider.getBlock(n);
      return {
        number: block.number,
        hash: block.hash,
        timestamp: block.timestamp,
        txCount: block.transactions.length,
        miner: block.miner,
      };
    })
  );
  res.json({ latest, blocks });
});

router.get('/block/:number', async (req, res) => {
  if (!chain.isConfigured()) return res.status(503).json({ error: 'Chain is not configured on the server yet.' });
  const provider = chain.getProvider();
  const block = await provider.getBlock(Number(req.params.number), true);
  if (!block) return res.status(404).json({ error: 'Block not found.' });
  res.json({
    number: block.number,
    hash: block.hash,
    parentHash: block.parentHash,
    timestamp: block.timestamp,
    miner: block.miner,
    gasUsed: block.gasUsed.toString(),
    gasLimit: block.gasLimit.toString(),
    transactions: block.prefetchedTransactions.map(serializeTxSummary),
  });
});

router.get('/tx/:hash', async (req, res) => {
  if (!chain.isConfigured()) return res.status(503).json({ error: 'Chain is not configured on the server yet.' });
  const provider = chain.getProvider();
  const [tx, receipt] = await Promise.all([
    provider.getTransaction(req.params.hash),
    provider.getTransactionReceipt(req.params.hash),
  ]);
  if (!tx) return res.status(404).json({ error: 'Transaction not found.' });

  const contract = chain.getContract();
  const logs = (receipt ? receipt.logs : []).map((log) => {
    let decoded = null;
    try {
      const parsed = contract.interface.parseLog(log);
      decoded = {
        name: parsed.name,
        args: Object.fromEntries(
          parsed.fragment.inputs.map((input, i) => [input.name, decodeArgValue(parsed.args[i], input.type)])
        ),
      };
    } catch (e) {
      // Not one of our contract's events — leave undecoded.
    }
    return { address: log.address, topics: log.topics, data: log.data, decoded };
  });

  res.json({
    hash: tx.hash,
    blockNumber: tx.blockNumber,
    from: tx.from,
    to: tx.to,
    value: tx.value.toString(),
    gasLimit: tx.gasLimit.toString(),
    gasUsed: receipt ? receipt.gasUsed.toString() : null,
    status: receipt ? receipt.status : null,
    data: tx.data,
    logs,
  });
});

module.exports = router;
