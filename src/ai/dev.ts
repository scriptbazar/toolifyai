// Since Next.js now handles dotenv, we don't need it here for the dev server
// if it shares the same environment. If running separately, you might need it.
// For now, we assume a unified environment.

import '@/ai/flows/user-management';
import '@/ai/flows/settings-management';
import '@/ai/flows/send-email';
import '@/ai/flows/ticket-management';
import '@/ai/flows/payment-management';
import '@/ai/flows/blog-management';
import '@/ai/flows/tool-management';
import '@/ai/flows/user-activity';
import '@/ai/flows/announcement-flow';
import '@/ai/flows/review-management';
import '@/ai/flows/utility-actions';
import '@/ai/flows/verify-recaptcha';
import '@/ai/flows/pdf-management';
import '@/ai/flows/currency-converter';
import '@/ai/flows/crypto-converter';
import '@/ai/flows/serp-checker';
import '@/ai/flows/url-shortener';
import '@/ai/flows/ai-writer';
import '@/ai/flows/media-management';
import '@/ai/flows/ai-email-composer';
import '@/ai/flows/youtube-data';
import '@/ai/flows/website-analyzer';
import '@/ai/flows/text-recognizer';
import '@/ai/flows/ifsc-finder';
import '@/ai/flows/text-to-speech';
