import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export interface ContactEmailInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

let cachedTransporter: Transporter | null = null;

export function isSmtpConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

export function warnIfSmtpMissing(): void {
  if (isSmtpConfigured()) return;

  const missing: string[] = [];
  if (!env.SMTP_HOST) missing.push('SMTP_HOST');
  if (!env.SMTP_USER) missing.push('SMTP_USER');
  if (!env.SMTP_PASS) missing.push('SMTP_PASS');

  console.warn(
    `⚠️  SMTP settings missing (${missing.join(', ')}). POST /api/contact will respond with 503 until configured.`,
  );
}

function getTransporter(): Transporter {
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
}

export async function sendContactEmail(input: ContactEmailInput): Promise<void> {
  if (!isSmtpConfigured()) {
    throw new AppError(
      'Contact email service is currently unavailable. Please try again later.',
      503,
    );
  }

  const transporter = getTransporter();
  const fromAddress = env.CONTACT_FROM || env.SMTP_USER;

  await transporter.sendMail({
    from: fromAddress,
    to: env.CONTACT_TO,
    replyTo: input.email,
    subject: `[MLSC Website] ${input.subject} - ${input.name}`,
    text: [
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      `Subject: ${input.subject}`,
      '',
      'Message:',
      input.message,
    ].join('\n'),
  });
}
