const express = require('express');
const fs = require('fs');
const path = require('path');
const chain = require('../chain');

const router = express.Router();

// Public — lets the frontend discover the deployed contract address/chain id
// without hardcoding them, so switching from the local Hardhat node to real
// Polygon Amoy is purely a server/.env change.
router.get('/', (req, res) => {
  if (!chain.isConfigured()) return res.json({ configured: false });
  const abi = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'chain', 'ProofRegistry.abi.json'), 'utf8'));
  res.json({
    configured: true,
    contractAddress: process.env.CONTRACT_ADDRESS,
    chainId: Number(process.env.CHAIN_ID),
    rpcUrl: process.env.RPC_URL,
    faucetAvailable: chain.isFaucetAvailable(),
    abi,
  });
});

module.exports = router;
