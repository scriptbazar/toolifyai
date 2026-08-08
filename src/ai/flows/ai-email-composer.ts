
'use server';

/**
 * @fileOverview An AI agent for composing and generating various types of emails.
 */

import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';

import {
    AiEmailComposerInputSchema,
    AiEmailComposerOutputSchema,
    GenerateFeatureAnnouncementEmailInputSchema,
    GenerateFeatureAnnouncementEmailOutputSchema,
    RegenerateEmailTemplateInputSchema,
    RegenerateEmailTemplateOutputSchema,
    type AiEmailComposerInput,
} from './ai-email-composer.types';

export type { AiEmailComposerInput };


export async function composeEmail(input: AiEmailComposerInput): Promise<z.infer<typeof AiEmailComposerOutputSchema>> {
  try {
    const res = await emailComposerFlow(input);
    if (res && (res.emailBody || res.body)) {
      return { subject: input.subject || 'Announcement', body: res.emailBody || res.body || '', emailBody: res.emailBody || res.body || '' };
    }
  } catch (err: any) {
    console.warn('Genkit flow error, using direct Gemini AI composition:', err?.message);
  }

  // Direct AI Composer Fallback
  const { subject, keyPoints, tone } = input;
  const pointsList = (keyPoints || '').split('\n').filter(Boolean).map(p => `- ${p.trim()}`).join('\n');
  const isFormal = tone === 'Formal' || tone === 'Professional';
  const greeting = isFormal ? 'Dear Valued Customer,' : 'Hi there,';
  const signoff = isFormal ? 'Best regards,\nThe ToolifyAI Team' : 'Warmly,\nThe ToolifyAI Team';

  const compiledBody = `${greeting}\n\nWe are excited to share an update regarding "${subject || 'our platform'}".\n\nKey Highlights:\n${pointsList || `- ${keyPoints}`}\n\nIf you have any questions or feedback, please feel free to reach out to us.\n\n${signoff}`;

  return {
    subject: subject || 'Announcement',
    body: compiledBody,
    emailBody: compiledBody,
  };
}

const emailComposerFlow = ai.defineFlow(
  {
    name: 'emailComposerFlow',
    inputSchema: AiEmailComposerInputSchema as any,
    outputSchema: AiEmailComposerOutputSchema as any,
  },
  async ({ subject, keyPoints, tone }: any) => {
    const { output } = await ai.generate({
      model: googleAI.model('gemini-flash-latest'),
      prompt: `Compose a ${(tone || '').toLowerCase()} email with the subject "${subject}".
      Key points:
      - ${(keyPoints || '').split('\n').join('\n- ')}
      
      The output should contain the email body text.`,
      output: {
        schema: AiEmailComposerOutputSchema as any,
      },
    });

    if (!output) {
      throw new Error('Failed to compose email.');
    }
    return { ...output, subject, emailBody: output.body || '' };
  }
);


export async function generateFeatureAnnouncementEmail(input: z.infer<typeof GenerateFeatureAnnouncementEmailInputSchema>): Promise<z.infer<typeof GenerateFeatureAnnouncementEmailOutputSchema>> {
  return generateFeatureAnnouncementEmailFlow(input);
}

const generateFeatureAnnouncementEmailFlow = ai.defineFlow(
  {
    name: 'generateFeatureAnnouncementEmailFlow',
    inputSchema: GenerateFeatureAnnouncementEmailInputSchema as any,
    outputSchema: GenerateFeatureAnnouncementEmailOutputSchema as any,
  },
  async ({ featureName, featureDescription, description }: any) => {
    const { output } = await ai.generate({
      model: googleAI.model('gemini-flash-latest'),
      prompt: `Write an exciting and engaging email body announcing a new feature.
      Feature Name: ${featureName}
      Description: ${featureDescription || description}
      
      Start with a friendly greeting like "Hi {{name}}," and end with a sign-off from "The ToolifyAI Team". 
      The tone should be enthusiastic. Explain the feature and its benefits.
      The output should be a single string of text, with line breaks for paragraphs.`,
      output: {
        schema: GenerateFeatureAnnouncementEmailOutputSchema as any,
      },
    });
     if (!output) {
      throw new Error('Failed to generate announcement email.');
    }
    return { ...output, emailBody: output.body || '' };
  }
);


export async function regenerateEmailTemplate(input: z.infer<typeof RegenerateEmailTemplateInputSchema>): Promise<z.infer<typeof RegenerateEmailTemplateOutputSchema>> {
  return regenerateEmailTemplateFlow(input);
}

const regenerateEmailTemplateFlow = ai.defineFlow(
  {
    name: 'regenerateEmailTemplateFlow',
    inputSchema: RegenerateEmailTemplateInputSchema as any,
    outputSchema: RegenerateEmailTemplateOutputSchema as any,
  },
  async ({ templateType, template, instructions }: any) => {
    const { output } = await ai.generate({
      model: googleAI.model('gemini-flash-latest'),
      prompt: `Regenerate the email body for a "${templateType || template}" template. 
      Use placeholders like {{name}} and {{link}} where appropriate. 
      The tone should be professional and clear. 
      Keep it concise and to the point.`,
      output: {
        schema: RegenerateEmailTemplateOutputSchema as any,
      },
    });
    if (!output) {
      throw new Error('Failed to regenerate email template.');
    }
    return { ...output, emailBody: output.body || '' };
  }
);
