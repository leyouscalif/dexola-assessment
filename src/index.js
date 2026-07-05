const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');
const killPort = require('kill-port');
const { callRpc } = require('./config/getContract');

require('dotenv').config();

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 3001;

const checkPort = async (port, maxPort = 65535) => {

    if (port > maxPort) {
        throw new Error("No available ports found");
    }

    try {
        await killPort(port, "tcp");
        await killPort(port, "udp");
        return port;
    } catch (err) {
        return checkPort(port + 1, maxPort);
    }
};

(async () => {
    const safePort = await checkPort(PORT);
    const getPort = (await import('get-port')).default; // dynamic import
    const final_port = await getPort({ port: safePort });

    console.log(`Port ${final_port} is free. Ready to start server.`);

    // Middleware
    app.use(cors({ origin: `http://localhost:${final_port}` }));
    app.use(express.json());
    app.use(morgan('dev'));

    // Routes
    app.use('/api/items', require('./routes/items'));
    app.use('/api/stats', require('./routes/stats'));


// GET /api/YoussoufaApiTest  Web3 intgrationn
    app.get('/api/YoussoufaApiTest', async (req, res) => {
        try {
            const chain = 'amoy';
            const testAddress = '0xc8bb789390B0830f65F3ADE615a45C6aD62cF03E';

            const [blockHex, balanceHex] = await Promise.all([
                callRpc(chain, 'eth_blockNumber', []),
                callRpc(chain, 'eth_getBalance', [testAddress, 'latest'])
            ]);

            const latestBlock = parseInt(blockHex, 16);
            const balanceWei = BigInt(balanceHex);
            const balancePol = (Number(balanceWei) / 1e18).toFixed(4);

            const result = {
                chain: 'polygon-amoy-testnet',
                latestBlock,
                account: {
                    address: testAddress,
                    balancePOL: balancePol
                },
                timestamp: new Date().toISOString()
            };

            console.log('YoussoufaApiTest result:', result);
            return res.json(result);
        } catch (err) {
            return res.status(500).json({
                error: 'Failed to fetch on-chain data',
                details: err.message || err.toString() || 'Unknown error'
            });
        }
    });

    require('./config/dbHandler.js').connect();

    /**
     * @route    [HTTP_METHOD] /api/endpoint
     * @desc     [Short summary of what this endpoint does, e.g., Reads or sets value in smart contract]
     * @author   [Your Name]
     * @access   [public/private/auth-required]
     * @param    {Request}  req  - Express request object. [Describe relevant body/query/params fields]
     * @param    {Response} res  - Express response object.
     * @returns  {JSON}          [Describe the JSON structure returned]
     * @throws   [Error conditions, e.g., 400 on invalid input, 500 on contract failure]
     *
     * @example
     * // Example request
     * curl -X POST http://localhost:3001/contract/value -H "Content-Type: application/json" -d '{"value": 42}'
     *
     * // Example response
     * {
     *   "message": "Value updated",
     *   "txHash": "0x..."
     * }
     */

    // Serve static files in production
    if (process.env.NODE_ENV === 'production') {
        app.use(express.static('client/build'));
        app.get('*', (req, res) => {
            res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
        });
    }

    // Start server
    app.listen(final_port, () => {
        console.log(`Backend running on http://localhost:${final_port}`);
    });
})();