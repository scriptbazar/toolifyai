'use server';

/**
 * @fileOverview An AI agent for recognizing and analyzing text within an image.
 */

import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { ImageAnnotatorClient } from '@google-cloud/vision';
import fs from 'fs';
import path from 'path';
import { 
    AnalyzeImageInputSchema,
    AnalyzeImageOutputSchema,
    type AnalyzeImageInput,
    type AnalyzeImageOutput
} from './text-recognizer.types';

// Helper to get service account credentials safely without breaking Webpack bundling
function getVisionCredentials() {
  const envKey = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (envKey) {
    try {
      const parsed = JSON.parse(envKey);
      return {
        credentials: {
          client_email: parsed.client_email,
          private_key: parsed.private_key,
        },
        projectId: parsed.project_id,
      };
    } catch (e) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT for Vision AI:", e);
    }
  }
  
  // Dynamic filesystem read to prevent Webpack module-not-found error on Vercel
  try {
    const keyPath = path.join(process.cwd(), 'firebase-service-account-key.json');
    if (fs.existsSync(keyPath)) {
      const content = fs.readFileSync(keyPath, 'utf8');
      const serviceAccount = JSON.parse(content);
      return {
        credentials: {
          client_email: serviceAccount.client_email,
          private_key: serviceAccount.private_key,
        },
        projectId: serviceAccount.project_id,
      };
    }
  } catch (e) {
    console.warn("Local service account key file not found:", e);
  }
  
  return null;
}

export async function analyzeImage(input: AnalyzeImageInput): Promise<AnalyzeImageOutput> {
    return textRecognizerFlow(input);
}

const textRecognizerFlow = ai.defineFlow(
    {
        name: 'textRecognizerFlow',
        inputSchema: AnalyzeImageInputSchema as any,
        outputSchema: AnalyzeImageOutputSchema as any,
    },
    async (input) => {
        const config = getVisionCredentials();
        const imageBuffer = Buffer.from(input.imageDataUri.split(',')[1], 'base64');

        if (config) {
            try {
                const visionClient = new ImageAnnotatorClient(config);
                const [result] = await visionClient.textDetection({
                    image: { content: imageBuffer },
                });

                const fullTextAnnotation = result.fullTextAnnotation || null;
                const textAnnotations = result.textAnnotations || [];

                return {
                    fullTextAnnotation: fullTextAnnotation,
                    textAnnotations: textAnnotations,
                };
            } catch (error) {
                console.warn('Google Cloud Vision API failed, falling back to Gemini Vision:', error);
            }
        }

        // Fallback using Gemini Vision Multimodal Model
        try {
            const { text } = await ai.generate({
                model: 'gemini-flash-latest',
                prompt: [
                    { media: { url: input.imageDataUri } },
                    { text: "Extract and list all readable text from this image clearly." }
                ]
            });

            return {
                fullTextAnnotation: { text: text || 'No text detected in image.' } as any,
                textAnnotations: [{ description: text || 'No text detected.' }] as any
            };
        } catch (fallbackError: any) {
            console.error('Gemini Vision fallback error:', fallbackError);
            throw new Error('Failed to analyze image with AI Vision engine.');
        }
    }
);
