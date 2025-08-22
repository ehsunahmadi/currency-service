// src/aggregator.service.ts

import { type RedisClientType, createClient } from 'redis';
import type { RateProvider } from './providers/types.js';

const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const CACHE_KEY = 'latest_currency_rates'; // Key for the rates object
const CACHE_TTL_SECONDS = 300;

export class AggregatorService {
	private providers: RateProvider[];
	private redisClient: RedisClientType;

	constructor(providers: RateProvider[]) {
		this.providers = providers;
		this.redisClient = createClient({ url: REDIS_URL });
		this.redisClient.on('error', (err) =>
			console.error('Redis Client Error', err)
		);
	}

	public async connect(): Promise<void> {
		await this.redisClient.connect();
		console.log('Connected to Redis successfully.');
	}

	// RENAMED: To getLatestRates (plural)
	public async getLatestRates(): Promise<Record<string, number> | null> {
		const cachedRates = await this.redisClient.get(CACHE_KEY);
		return cachedRates ? JSON.parse(cachedRates) : null;
	}

	// RENAMED: To updateRates (plural)
	public async updateRates(): Promise<Record<string, number>> {
		console.log(
			`Starting rate update cycle from ${this.providers.length} provider(s)...`
		);
		// For simplicity, we'll just use the first provider.
		const provider = this.providers[1];
		if (!provider) throw new Error('No providers configured.');

		const rates = await provider.fetchRates();

		console.log('Fetched new rates:', rates);

		await this.redisClient.set(CACHE_KEY, JSON.stringify(rates), {
			EX: CACHE_TTL_SECONDS,
		});

		return rates;
	}
}
