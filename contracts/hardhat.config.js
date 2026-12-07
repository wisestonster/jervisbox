require('@nomicfoundation/hardhat-toolbox');
require('dotenv').config({ path: __dirname + '/.env' });

const AMOY_RPC_URL = process.env.AMOY_RPC_URL || '';
const DEPLOYER_PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY || '';

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: '0.8.20',
  networks: {
    // scripts/persistent-node.js sets JB_GENESIS_TIMESTAMP when replaying its
    // on-disk journal, so the restored chain's genesis (and every block after
    // it) gets the exact same timestamp as the original.
    ...(process.env.JB_GENESIS_TIMESTAMP && {
      hardhat: { initialDate: new Date(Number(process.env.JB_GENESIS_TIMESTAMP) * 1000).toISOString() },
    }),
    localhost: {
      url: 'http://127.0.0.1:8545',
    },
    // Polygon Amoy testnet — only used once you provide your own funded key + RPC URL.
    // See contracts/README.md for how to obtain both.
    amoy: {
      url: AMOY_RPC_URL,
      chainId: 80002,
      accounts: DEPLOYER_PRIVATE_KEY ? [DEPLOYER_PRIVATE_KEY] : [],
    },
  },
};
