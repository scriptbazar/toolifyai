import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY;
const validApiKey = (apiKey && apiKey !== 'your_gemini_api_key') ? apiKey : undefined;

export const ai = genkit({
  plugins: [googleAI({ apiKey: validApiKey })],
  model: googleAI.model('gemini-flash-latest'),
});
