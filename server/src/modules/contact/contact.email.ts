import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';
import type { EmailNotificationStatus } from './contact.model.js';

export interface EmailDispatchResult {
  emailSent: boolean;
  emailStatus: EmailNotificationStatus;
  detail: string;
}

export interface EmailSender {
  sendContactAlert(params: {
    signalId: string;
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
  }): Promise<EmailDispatchResult>;
}

export class NodemailerContactEmailSender implements EmailSender {
  isConfigured(): boolean {
    return Boolean(
      env.SMTP_HOST.trim() &&
        env.SMTP_USER.trim() &&
        env.SMTP_PASS.trim() &&
        env.CONTACT_NOTIFY_TO.trim(),
    );
  }

  async sendContactAlert(params: {
    signalId: string;
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
  }): Promise<EmailDispatchResult> {
    if (!this.isConfigured()) {
      return {
        emailSent: false,
        emailStatus: 'not_configured',
        detail:
          'Message saved securely in database. Email notification skipped because SMTP is not configured.',
      };
    }

    try {
      const transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: env.SMTP_USER,
        to: env.CONTACT_NOTIFY_TO,
        replyTo: params.senderEmail,
        subject: `[SPIDER-OS Web Signal] ${params.subject}`,
        text: [
          `Signal ID: ${params.signalId}`,
          `From: ${params.senderName} <${params.senderEmail}>`,
          '',
          params.message,
        ].join('\n'),
      });

      return {
        emailSent: true,
        emailStatus: 'sent',
        detail: 'Message stored in database and email notification dispatched via configured SMTP.',
      };
    } catch {
      return {
        emailSent: false,
        emailStatus: 'failed',
        detail:
          'Message stored in database, but SMTP email notification failed to send.',
      };
    }
  }
}
