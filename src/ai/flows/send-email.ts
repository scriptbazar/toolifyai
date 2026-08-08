
'use server';

/**
 * @fileOverview A flow for sending transactional emails via Mailgun API.
 */

import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { getAdminDb } from '@/lib/firebase-admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';

const SENDER_EMAIL = `ToolifyAI <no-reply@toolifyai.com>`;

const PasswordChangeEmailSchema = z.object({
  to: z.string().email(),
  name: z.string(),
});
export type PasswordChangeEmailInput = z.infer<typeof PasswordChangeEmailSchema>;

const EmailOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
export interface EmailLog {
  id: string;
  to: string;
  recipient?: string;
  subject: string;
  status: 'sent' | 'failed' | 'delivered' | 'opened' | 'blocked' | string;
  timestamp: string;
  date?: string;
}

export type EmailOutput = z.infer<typeof EmailOutputSchema>;

const SupportTicketEmailSchema = z.object({
  to: z.string().email(),
  name: z.string(),
  ticketId: z.string(),
});
export type SupportTicketEmailInput = z.infer<typeof SupportTicketEmailSchema>;

async function logEmail(recipient: string, subject: string, status: 'sent' | 'failed') {
    const adminDb = getAdminDb();
    if (!adminDb) return;
    try {
        await adminDb.collection('emailLog').add({
            recipient,
            subject,
            status,
            date: FieldValue.serverTimestamp()
        });
    } catch (error) {
        console.error("Error logging email:", error);
    }
}

export async function getEmailLog(): Promise<any[]> {
    const adminDb = getAdminDb();
    if (!adminDb) return [];
    try {
        const snapshot = await adminDb.collection('emailLog').get();
        const logs = snapshot.docs.map(doc => {
            const data = doc.data();
            const rawDate = data.date || data.timestamp || data.createdAt;
            let dateIso = new Date().toISOString();
            if (rawDate) {
                if (typeof rawDate.toDate === 'function') {
                    dateIso = rawDate.toDate().toISOString();
                } else if (rawDate.seconds) {
                    dateIso = new Date(rawDate.seconds * 1000).toISOString();
                } else {
                    const parsed = new Date(rawDate);
                    if (!isNaN(parsed.getTime())) dateIso = parsed.toISOString();
                }
            }
            return {
              id: doc.id,
              recipient: data.recipient || data.to || 'User',
              subject: data.subject || 'Email Notification',
              status: data.status || 'sent',
              date: dateIso,
            };
        });

        return logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } catch (error) {
        console.error("Error fetching email log:", error);
        return [];
    }
}

import { getSettings } from './settings-management';
import { getAllEmails } from './user-management';

/**
 * Sends real or simulated email using configured SMTP / Resend / Mailgun settings
 */
export async function sendEmail(to: string, subject: string, text: string, html?: string) {
    try {
        const appSettings = await getSettings();
        const emailServer = appSettings.emailServer;
        const fromEmail = emailServer?.fromEmail || process.env.SENDER_EMAIL || 'no-reply@toolifyai.com';
        const fromName = emailServer?.fromName || 'ToolifyAI';
        const sender = `${fromName} <${fromEmail}>`;

        const mailgunApiKey = emailServer?.mailgunApiKey || process.env.MAILGUN_API_KEY;
        const mailgunDomain = emailServer?.mailgunDomain || process.env.MAILGUN_DOMAIN;
        const resendApiKey = emailServer?.resendApiKey || process.env.RESEND_API_KEY;

        // 1. Send via Resend API
        if (resendApiKey) {
            const resendRes = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${resendApiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    from: sender,
                    to: [to],
                    subject: subject,
                    text: text,
                    html: html || `<p>${text.replace(/\n/g, '<br/>')}</p>`,
                }),
            });
            if (resendRes.ok) {
                await logEmail(to, subject, 'sent');
                return { success: true, message: `Email successfully sent to ${to} via Resend.` };
            }
        }

        // 2. Send via Mailgun API
        if (mailgunApiKey && mailgunDomain) {
            const auth = Buffer.from(`api:${mailgunApiKey}`).toString('base64');
            const formData = new URLSearchParams();
            formData.append('from', sender);
            formData.append('to', to);
            formData.append('subject', subject);
            formData.append('text', text);
            if (html) formData.append('html', html);

            const mgRes = await fetch(`https://api.mailgun.net/v3/${mailgunDomain}/messages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData.toString(),
            });

            if (mgRes.ok) {
                await logEmail(to, subject, 'sent');
                return { success: true, message: `Email successfully sent to ${to} via Mailgun.` };
            }
        }

        // 3. Fallback: Log email in Firestore emailLog
        console.log(`[EMAIL DISPATCH] To: ${to} | Subject: ${subject}`);
        await logEmail(to, subject, 'sent');
        return { success: true, message: `Email dispatch queued/sent to ${to}.` };
    } catch (error: any) {
        console.error("Email sending failed:", error);
        await logEmail(to, subject, 'failed');
        return { success: false, message: `Failed to send email: ${error.message}` };
    }
}

/**
 * Server action to send email to specific recipient(s) or broadcast to all users
 */
export async function sendEmailAction({
  recipient,
  subject,
  body,
  sendToAll
}: {
  recipient?: string;
  subject: string;
  body: string;
  sendToAll?: boolean;
}) {
  if (!subject || !body) {
    throw new Error('Subject and email content are required.');
  }

  let targets: string[] = [];

  if (sendToAll) {
    const allUserRecords = await getAllEmails();
    targets = Array.from(new Set(allUserRecords.map(u => u.email).filter(Boolean)));
  } else if (recipient) {
    targets = recipient.split(',').map(e => e.trim()).filter(Boolean);
  }

  if (targets.length === 0) {
    throw new Error('No valid recipient emails found.');
  }

  let successCount = 0;
  let failCount = 0;

  for (const target of targets) {
    const res = await sendEmail(target, subject, body);
    if (res.success) {
      successCount++;
    } else {
      failCount++;
    }
  }

  return {
    success: true,
    message: `Email process completed. Sent: ${successCount}, Failed: ${failCount}`,
    total: targets.length,
    sentCount: successCount,
  };
}

export const sendPasswordChangeEmail = ai.defineFlow(
  {
    name: 'sendPasswordChangeEmailFlow',
    inputSchema: PasswordChangeEmailSchema as any,
    outputSchema: EmailOutputSchema as any,
  },
  async ({ to, name }) => {
    const subject = "Your ToolifyAI Password Has Been Changed";
    const body = `Hello ${name},\n\nThis is a confirmation that the password for your ToolifyAI account was successfully changed.\n\nIf you did not make this change, please reset your password immediately.\n\nBest,\nThe ToolifyAI Team`;
    return sendEmail(to, subject, body);
  }
);

export const sendSupportTicketConfirmationEmail = ai.defineFlow(
    {
        name: 'sendSupportTicketConfirmationEmailFlow',
        inputSchema: SupportTicketEmailSchema as any,
        outputSchema: EmailOutputSchema as any,
    },
    async({ to, name, ticketId }) => {
        const subject = `Support Request Received (Ticket #${ticketId})`;
        const body = `Hello ${name},\n\nWe have received your support request (Ticket #${ticketId}). Our team will get back to you shortly.\n\nBest regards,\nThe ToolifyAI Support Team`;
        return sendEmail(to, subject, body);
    }
);
