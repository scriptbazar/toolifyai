
'use server';

/**
 * @fileOverview A flow for fetching live cryptocurrency exchange rates.
 */

import { z } from 'zod';

const ExchangeRateResponseSchema = z.object({
  rates: z.record(z.object({
    name: z.string(),
    unit: z.string(),
    value: z.number(),
    type: z.enum(['crypto', 'fiat', 'commodity']),
  })),
});

export const getCryptoExchangeRates = async (): Promise<Record<string, number>> => {
  try {
    const apiKey = process.env.COINGECKO_API_KEY;
    if (apiKey && apiKey !== 'your_coingecko_api_key') {
      const response = await fetch('https://api.coingecko.com/api/v3/exchange_rates', {
        headers: { 'x-cg-demo-api-key': apiKey },
        next: { revalidate: 60 }
      });
      if (response.ok) {
        const data = await response.json();
        const validatedData = ExchangeRateResponseSchema.safeParse(data);
        if (validatedData.success) {
          const allRates: { [key: string]: number } = {};
          for (const key in validatedData.data.rates) {
            allRates[key.toUpperCase()] = validatedData.data.rates[key].value;
          }
          const btcToUsdRate = allRates['USD'];
          if (btcToUsdRate) {
            const ratesInUsd: { [key: string]: number } = {};
            for (const key in allRates) {
              ratesInUsd[key] = allRates[key] / btcToUsdRate;
            }
            return ratesInUsd;
          }
        }
      }
    }

    // Public fallback to CoinGecko free simple price API
    const fallbackRes = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether,binancecoin,solana,cardano,ripple,dogecoin&vs_currencies=usd', { next: { revalidate: 120 } });
    if (fallbackRes.ok) {
      const fallbackData = await fallbackRes.json();
      return {
        BTC: fallbackData.bitcoin?.usd || 65000,
        ETH: fallbackData.ethereum?.usd || 3500,
        USDT: fallbackData.tether?.usd || 1,
        BNB: fallbackData.binancecoin?.usd || 580,
        SOL: fallbackData.solana?.usd || 145,
        ADA: fallbackData.cardano?.usd || 0.45,
        XRP: fallbackData.ripple?.usd || 0.55,
        DOGE: fallbackData.dogecoin?.usd || 0.12,
        USD: 1,
      };
    }

    throw new Error('All crypto rate providers unavailable.');
  } catch (error: any) {
    console.error("Error in getCryptoExchangeRates:", error);
    return {
      BTC: 65000, ETH: 3500, USDT: 1, BNB: 580, SOL: 145, ADA: 0.45, XRP: 0.55, DOGE: 0.12, USD: 1
    };
  }
};
