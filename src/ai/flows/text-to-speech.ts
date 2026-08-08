'use server';

/**
 * @fileOverview A flow for converting text to speech using Google's AI models.
 */

import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import wav from 'wav';
import { TextToSpeechInputSchema, TextToSpeechOutputSchema, type TextToSpeechInput } from './text-to-speech.types';


// Helper function to convert PCM audio buffer to WAV format as a Base64 string
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', (d: any) => {
      bufs.push(d);
    });
    writer.on('end', () => {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

export async function textToSpeech(input: TextToSpeechInput): Promise<z.infer<typeof TextToSpeechOutputSchema>> {
    return textToSpeechFlow(input);
}


const textToSpeechFlow = ai.defineFlow(
  {
    name: 'textToSpeechFlow',
    inputSchema: TextToSpeechInputSchema as any,
    outputSchema: TextToSpeechOutputSchema as any,
  },
  async (input) => {
    const { text, voice } = input;
    const modelsToTry = [
      'gemini-flash-latest',
      'gemini-3.5-flash',
      'gemini-3.1-flash-tts-preview',
    ];

    for (const modelName of modelsToTry) {
      try {
        const { media } = await ai.generate({
          model: googleAI.model(modelName as any),
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voice || 'Algenib' },
              },
            },
          },
          prompt: text,
        });

        if (media && media.url) {
          const audioBuffer = Buffer.from(
            media.url.substring(media.url.indexOf(',') + 1),
            'base64'
          );
          const wavBase64 = await toWav(audioBuffer);
          return { audioDataUri: `data:audio/wav;base64,${wavBase64}` };
        }
      } catch (err: any) {
        console.warn(`TTS model ${modelName} encountered issue: ${err?.message}. Trying fallback...`);
      }
    }

    // High-reliability Fallback if Google AI API models hit 503 High Demand
    const encodedText = encodeURIComponent(text.substring(0, 300));
    const fallbackAudioUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=en&client=tw-ob`;
    
    return {
      audioDataUri: fallbackAudioUrl,
    };
  }
);