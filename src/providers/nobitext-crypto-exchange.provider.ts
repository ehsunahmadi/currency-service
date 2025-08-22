// src/providers/mock-crypto-exchange.provider.ts
import type { RateProvider } from './types.js';

// shape of data would be: {
//   "status": 200,
//   "data": {
//     "currencies": {
//       "USDT": {
//         "price": 93650,
//         "sell_price": 93650,
//         "buy_price": 93650,
//         "diff24d": "-1.94",
//         "diff7d": "0.64",
//         "diff30d": "6.60",
//         "last24h": 95500,
//         "last24hMin": 93650,
//         "last24hMax": 96100,
//         "last7d": 93050,
//         "last7dMin": 91800,
//         "last7dMax": 96100,
//         "last30d": 87850,
//         "last30dMin": 86900,
//         "last30dMax": 96100
//       }
//     }
//   }
// }

interface NobitexApiResponse {
	status: number;
	data: {
		currencies: {
			[key: string]: {
				price: number;
				sell_price: number;
				buy_price: number;
				diff24d: string;
				diff7d: string;
				diff30d: string;
				last24h: number;
				last24hMin: number;
				last24hMax: number;
				last7d: number;
				last7dMin: number;
				last7dMax: number;
				last30d: number;
				last30dMin: number;
				last30dMax: number;
			};
		};
	};
}

// The provider interface is now expected to return a record of rates.
export class NobitexCryptoExchangeProvider implements RateProvider {
	name = 'NobitexCryptoExchange';

	async fetchRates(): Promise<Record<string, number>> {
		console.log(`[${this.name}] Fetching all rates...`);
		const url = 'https://api.tetherland.com/currencies';
		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(
				`Failed to fetch rates from ${this.name}: ${response.statusText}`
			);
		}
		const data = (await response.json()) as NobitexApiResponse;
		// Assuming the API returns an array of objects with 'currency' and 'rate' fields
		const rates: Record<string, number> = {};

		for (const [currency, info] of Object.entries(data.data.currencies)) {
			if (currency === 'USDT') {
				rates.USD = info.price * 10;
			}
		}

		return rates;
	}
}
