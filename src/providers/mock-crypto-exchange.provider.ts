// src/providers/mock-crypto-exchange.provider.ts
import type { RateProvider } from './types.js';

// The provider interface is now expected to return a record of rates.
export class MockCryptoExchangeProvider implements RateProvider {
	name = 'MockCryptoExchange';

	async fetchRates(): Promise<Record<string, number>> {
		console.log(`[${this.name}] Fetching all rates...`);
		// In a real implementation, you would fetch rates for multiple pairs.
		return {
			USD: 585000 + Math.random() * 500,
			EUR: 632000 + Math.random() * 500, // Mocked Euro rate
			AED: 159000 + Math.random() * 200, // Mocked Dirham rate
		};
	}
}
