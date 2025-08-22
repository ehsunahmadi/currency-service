// src/index.ts

import 'dotenv/config';
import Fastify from 'fastify';
import cron from 'node-cron';
import { AggregatorService } from './aggregator.service.js';
import { MockCryptoExchangeProvider } from './providers/mock-crypto-exchange.provider.js';
import { NobitexCryptoExchangeProvider } from './providers/nobitext-crypto-exchange.provider.js';

const PORT = 3001;
const CLIENT_API_KEY = process.env.CLIENT_API_KEY;

if (!CLIENT_API_KEY) {
	throw new Error('FATAL: CLIENT_API_KEY is not defined in the .env file.');
}

const loggerConfig =
	process.env.NODE_ENV !== 'production'
		? { transport: { target: 'pino-pretty' } }
		: true;

const server = Fastify({ logger: loggerConfig });

const providers = [
	new MockCryptoExchangeProvider(),
	new NobitexCryptoExchangeProvider(),
];
const aggregator = new AggregatorService(providers);

// API Key Authentication Hook (Middleware)
server.addHook('preHandler', async (request, reply) => {
	if (request.routerPath === '/status') return;

	const providedKey = request.headers['x-api-key'];
	if (providedKey !== CLIENT_API_KEY) {
		reply
			.code(401)
			.send({ error: 'Unauthorized: Invalid or missing API key.' });
	}
});

// API Endpoints
server.get('/status', () => ({ status: 'online' }));

server.get('/rates', async (request, reply) => {
	try {
		let rates = await aggregator.getLatestRates();
		if (!rates) {
			console.warn('Cache miss on /rates. Triggering live update...');
			rates = await aggregator.updateRates();
		}
		return rates || {};
	} catch (error) {
		console.error('Failed to get rates in handler:', error);
		reply
			.code(503)
			.send({ error: 'Service Unavailable: Could not fetch latest rates.' });
	}
});

// Server Startup & Cron Job
async function start() {
	try {
		await aggregator.connect();
		await aggregator.updateRates();

		cron.schedule('*/5 * * * *', () => {
			console.log('Running scheduled rate update...');
			aggregator
				.updateRates()
				.catch((err: any) => console.error('Scheduled update failed:', err));
		});

		// --- THE DEFINITIVE FIX IS HERE ---
		// We explicitly tell the server to listen on all network interfaces.
		// This is the standard for running inside a Docker container.
		await server.listen({ port: PORT, host: '0.0.0.0' });
		console.log(`Iran Currency Service listening on port ${PORT}`);
	} catch (error) {
		console.error('FATAL: Failed to start server:', error);
		process.exit(1);
	}
}

start();
