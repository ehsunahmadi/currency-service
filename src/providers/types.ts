// src/providers/types.ts
export interface RateProvider {
	[x: string]: any;
	name: string;
	fetchRates(): Promise<Record<string, number>>; // Changed from fetchRate to fetchRates
}
