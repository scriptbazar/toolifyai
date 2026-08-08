import { z } from 'zod';

export const AiEmailComposerInputSchema = z.object({
  recipient: z.string().optional(),
  subject: z.string().optional(),
  prompt: z.string().optional(),
  keyPoints: z.string().optional(),
  tone: z.string().optional(),
  emailType: z.string().optional(),
});
export type AiEmailComposerInput = z.infer<typeof AiEmailComposerInputSchema>;

export const AiEmailComposerOutputSchema = z.object({
  subject: z.string(),
  body: z.string(),
  emailBody: z.string().optional(),
});

export const GenerateFeatureAnnouncementEmailInputSchema = z.object({
  featureName: z.string().optional(),
  description: z.string().optional(),
  featureDescription: z.string().optional(),
});

export const GenerateFeatureAnnouncementEmailOutputSchema = z.object({
  subject: z.string(),
  body: z.string(),
  emailBody: z.string().optional(),
});

export const RegenerateEmailTemplateInputSchema = z.object({
  template: z.string().optional(),
  instructions: z.string().optional(),
  templateType: z.string().optional(),
});

export const RegenerateEmailTemplateOutputSchema = z.object({
  subject: z.string(),
  body: z.string(),
  emailBody: z.string().optional(),
});
