
'use server';

/**
 * @fileOverview A flow for fetching live currency exchange rates.
 */

import { z } from 'zod';
import { ai } from '@/ai/genkit';


const ExchangeRateResponseSchema = z.object({
  rates: z.record(z.object({
    name: z.string(),
    unit: z.string(),
    value: z.number(),
    type: z.string(),
  })),
});


export const getExchangeRates = async (): Promise<Record<string, number>> => {
  try {
    const apiKey = process.env.COINGECKO_API_KEY;
    if (apiKey && apiKey !== 'your_coingecko_api_key') {
      const response = await fetch('https://api.coingecko.com/api/v3/exchange_rates', {
        headers: { 'x-cg-demo-api-key': apiKey },
        next: { revalidate: 300 }
      });
      if (response.ok) {
        const data = await response.json();
        const validatedData = ExchangeRateResponseSchema.safeParse(data);
        if (validatedData.success) {
          const fiatRates: { [key: string]: number } = {};
          for (const key in validatedData.data.rates) {
            if (validatedData.data.rates[key].type === 'fiat') {
              fiatRates[key.toUpperCase()] = validatedData.data.rates[key].value;
            }
          }
          const usdRate = fiatRates['USD'];
          if (usdRate) {
            const ratesInUsd: { [key: string]: number } = {};
            for (const key in fiatRates) {
              ratesInUsd[key] = fiatRates[key] / usdRate;
            }
            return ratesInUsd;
          }
        }
      }
    }

    // High-reliability public fallback for fiat currency rates
    const fallbackRes = await fetch('https://open.er-api.com/v6/latest/USD', { next: { revalidate: 3600 } });
    if (fallbackRes.ok) {
      const fallbackData = await fallbackRes.json();
      if (fallbackData?.rates) {
        return fallbackData.rates;
      }
    }

    throw new Error('All currency rate providers unavailable.');
  } catch (error: any) {
    console.error("Error in getExchangeRates:", error);
    // Hardcoded emergency fallback rates relative to USD
    return {
      USD: 1, EUR: 0.92, GBP: 0.78, INR: 83.5, JPY: 155.2, CAD: 1.36, AUD: 1.51, CHF: 0.90, CNY: 7.24, BRL: 5.45
    };
  }
};

