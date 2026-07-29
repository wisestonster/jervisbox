const fs = require('fs');
const path = require('path');
const hre = require('hardhat');

// Writes/updates a single KEY=value line in a dotenv file, preserving the rest.
function upsertEnv(filePath, updates) {
  let lines = [];
  if (fs.existsSync(filePath)) {
    lines = fs.readFileSync(filePath, 'utf8').split('\n').filter(Boolean);
  }
  const seen = new Set();
  lines = lines.map((line) => {
    const key = line.split('=')[0];
    if (Object.prototype.hasOwnProperty.call(updates, key)) {
      seen.add(key);
      return `${key}=${updates[key]}`;
    }
    return line;
  });
  for (const [key, value] of Object.entries(updates)) {
    if (!seen.has(key)) lines.push(`${key}=${value}`);
  }
  fs.writeFileSync(filePath, lines.join('\n') + '\n');
}

async function main() {
  const ProofRegistry = await hre.ethers.getContractFactory('ProofRegistry');
  const contract = await ProofRegistry.deploy();
  await contract.waitForDeployment();
  const address = await contract.getAddress();

  const networkName = hre.network.name;
  const rpcUrl = hre.network.config.url;
  console.log(`ProofRegistry deployed to ${address} on network "${networkName}"`);

  // Keep the server's copy of the ABI in sync — the server has no hardhat dependency.
  const artifact = await hre.artifacts.readArtifact('ProofRegistry');
  const serverChainDir = path.join(__dirname, '..', '..', 'server', 'src', 'chain');
  fs.mkdirSync(serverChainDir, { recursive: true });
  fs.writeFileSync(
    path.join(serverChainDir, 'ProofRegistry.abi.json'),
    JSON.stringify(artifact.abi, null, 2) + '\n'
  );

  const serverEnvPath = path.join(__dirname, '..', '..', 'server', '.env');
  const envUpdates = {
    CONTRACT_ADDRESS: address,
    RPC_URL: rpcUrl,
    CHAIN_ID: (await hre.ethers.provider.getNetwork()).chainId.toString(),
  };

  // Local-only faucet: Hardhat's node prints this exact key (Account #0) on
  // every boot — it's already public knowledge, never a real secret — so a
  // faucet endpoint can send test funds without anyone having to import a
  // private key into their wallet. Never do this for "amoy": that would mean
  // shipping a real funded key into a served .env file.
  if (networkName === 'localhost') {
    envUpdates.FAUCET_PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
  }

  upsertEnv(serverEnvPath, envUpdates);
  console.log(`server/.env updated with CONTRACT_ADDRESS, RPC_URL, CHAIN_ID for "${networkName}".`);
  if (networkName === 'localhost') {
    console.log('Faucet enabled (server/.env FAUCET_PRIVATE_KEY set to Hardhat\'s well-known Account #0).');
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
