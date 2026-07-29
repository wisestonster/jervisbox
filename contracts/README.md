# JervisBox contracts

`ProofRegistry.sol` is a one-function contract: `seal(bytes32 root, bytes calldata meta)` emits a
`Sealed` event and stores no state. The JervisBox backend indexes that event to confirm a project's
Merkle root was really committed on-chain.

## Local development (default, no external network needed)

```bash
npm install
npx hardhat node                                   # run in a separate terminal, leave it running
npm run deploy:localhost                           # deploys + writes CONTRACT_ADDRESS/RPC_URL/CHAIN_ID into ../server/.env
```

Import one of the private keys printed by `hardhat node` into your browser wallet (MetaMask →
"Import Account"), then add a custom network pointing at `http://127.0.0.1:8545`, chain id `31337`.
That account starts with 10,000 test ETH — plenty of gas for `seal()` calls.

## Real Polygon Amoy testnet

1. Get testnet MATIC from a [Polygon Amoy faucet](https://faucet.polygon.technology/) for the wallet
   you intend to deploy from.
2. Get an RPC URL — either a public endpoint (e.g. `https://rpc-amoy.polygon.technology`) or a free
   key from Alchemy/Infura.
3. Create `contracts/.env`:
   ```
   AMOY_RPC_URL=https://your-rpc-url
   DEPLOYER_PRIVATE_KEY=0xyourprivatekey
   ```
   Never commit this file or reuse a key that holds real funds.
4. `npm run deploy:amoy` — deploys to Amoy and updates `server/.env` the same way the local script
   does. No application code changes are needed to switch networks.
