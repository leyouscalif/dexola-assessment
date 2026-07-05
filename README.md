# Engineering Assessment

## 📝 Objective

The goal of this assessment is to evaluate your ability to:

Work with Web3 technologies and integrate blockchain functionality into a decentralized application (dApp).

---

## 📌 Task Instructions

### 1. Create a New API Endpoint

Add a new route in `src/index.js` named:

```
/api/[YourName]ApiTest
```

### 2. Smart Contract Interaction

- Select any **pre-deployed** or **public smart contract** (mainnet or testnet).
- Fetch some data — balance, contract state, public variables, latest block number, etc.
- Return the result as JSON through your new endpoint.

> 💡 You can use the `callRpc` helper in `src/config/getContract.js` to make JSON-RPC calls to any supported chain — **no API key required**.

### 3. Output

- Return the fetched data as a JSON response.
- Print the result to the console as well.
- No UI or database persistence needed — just demonstrate successful data fetching.

---

## ⚙️ Supported Chains (no key needed)

| Chain     | Network         |
|-----------|-----------------|
| ethereum  | Ethereum Mainnet |
| polygon   | Polygon Mainnet  |
| bsc       | BNB Smart Chain  |
| arbitrum  | Arbitrum One     |
| avalanche | Avalanche C-Chain|
| optimism  | Optimism         |
| fantom    | Fantom Opera     |
| xdai      | Gnosis Chain     |

All RPC endpoints are free and public — no signup required.

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm run dev
```

The server starts on `http://localhost:3001` by default.

---

## 📤 Submission

Submit any one of:

- A **short screen recording** showing the API call and console output
- **Screenshots** of the terminal and API response
- A **GitHub link** with your changes pushed

---

## ⏰ Time Expectation

Estimated: **30–60 minutes**

---

## 📝 Notes

- Use any Web3 library you prefer: `ethers.js`, `web3.js`, or plain `axios` with the `callRpc` helper.
- Keep the code **clean and simple**.
- Handle errors gracefully where possible.


     # Result

## Assessment — Web3 API Endpoint

### Objective

Implement an API route (`GET /api/YoussoufaApiTest`) demonstrating a successful interaction with the blockchain via JSON-RPC, using the `callRpc` helper provided in `src/config/getContract.js`.

### Endpoint

```
GET /api/YoussoufaApiTest
```

Returns JSON containing:
- the latest block number of the queried chain (`eth_blockNumber`)
- the balance (`eth_getBalance`) of an address I own, funded via a faucet
- a request timestamp

### Approach and technical choices

#### 1. Initial tests on the public mainnet RPCs provided

I first tested the public endpoints mentioned in the instructions (`cloudflare-eth.com` for Ethereum, `polygon-rpc.com` for Polygon) via direct JSON-RPC calls (`curl`).

Result: consistent failures.
- `cloudflare-eth.com` → `-32603 Internal error` on `eth_call` and `eth_getBalance`.
- `polygon-rpc.com` → `403` error with the message `API key disabled, reason: tenant disabled`, indicating that this "public" endpoint now requires an API key on the provider's side, or that the service's access policy has changed.

These failures were verified independently of my code (direct `curl` tests against the RPCs), confirming that the issue was with the endpoints themselves, not with my implementation.

#### 2. Test with an alternative RPC: `ethereum-rpc.publicnode.com`

I switched to the **PublicNode** public endpoint for Ethereum Mainnet (`https://ethereum-rpc.publicnode.com`), which does not require an API key.

Result: success on `eth_blockNumber` and `eth_getBalance`. However, to demonstrate a meaningful balance read, I would have had to use an arbitrary mainnet address (with no guarantee of a significant balance or real control over the address), which limited the demonstrative value of the test.

#### 3. Final choice: Polygon Amoy test network

To make the test more concrete and verifiable, I moved to the **Polygon Amoy** test network (`https://rpc-amoy.polygon.technology`), because:

- I own a personal MetaMask address funded with **POL** via an official Amoy faucet — allowing me to demonstrate a real, verifiable balance read on an address I actually control.
- The public Amoy endpoint proved functional during direct (`curl`) tests, with no API key required.
- This choice makes it possible to concretely validate the full chain: faucet → funded address → on-chain read via the API → JSON response.

### Changes made to the project

1. **`src/config/constant.js`** — added the `AmoyTestnet` constant:
   ```js
   const AmoyTestnet = "https://rpc-amoy.polygon.technology"
   ```

2. **`src/config/getContract.js`** — registered the `amoy` chain in `RPC_URLS`:
   ```js
   amoy: AmoyTestnet,
   ```

3. **`src/index.js`** — added the `GET /api/YoussoufaApiTest` route, using `callRpc` to make two parallel JSON-RPC calls (`eth_blockNumber` and `eth_getBalance`) on the Amoy network.

### Screenshots

Combined view showing: the endpoint's result in the browser (Pretty-print JSON), the route's code in VS Code, and the `curl` call with its response in the terminal.

![Endpoint result - browser, code and terminal](screenshots/api-result.png)

### Example result

```bash
curl http://localhost:3024/api/YoussoufaApiTest
```

```json
{
  "chain": "polygon-amoy-testnet",
  "latestBlock": 41401011,
  "account": {
    "address": "0xc8bb789390B0830f65F3ADE615a45C6aD62cF03E",
    "balancePOL": "3.2132"
  },
  "timestamp": "2026-07-05T02:00:23.586Z"
}
```

The result is also logged on the server side (console) at the time of the call.

### How to test

```bash
npm install
npm run dev
```

The server starts on a dynamically chosen free port (shown in the console at startup, e.g. `http://localhost:3024`).

```bash
curl http://localhost:<PORT>/api/YoussoufaApiTest
```

### Note

The instability observed on free public RPCs (Cloudflare, Polygon mainnet) illustrates a common reality of Web3 development: these endpoints do not guarantee continuous availability. In a production environment, it would be advisable to use a dedicated RPC provider with an API key (Alchemy, Infura, etc.) to ensure service reliability.
