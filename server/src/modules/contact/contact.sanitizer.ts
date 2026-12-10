export interface RawContactInput {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  website?: string;
}

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const HTML_TAG_RE = /<[^>]*>/g;
const URL_RE = /https?:\/\/[^\s]+/gi;

export function sanitizeText(value: string): string {
  return value
    .replace(CONTROL_CHARS_RE, '')
    .replace(HTML_TAG_RE, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeMessageBody(value: string): string {
  return value
    .replace(CONTROL_CHARS_RE, '')
    .replace(HTML_TAG_RE, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function evaluateSpamSignals(input: RawContactInput): {
  isSpam: boolean;
  reason?: string;
} {
  // 1. Honeypot trap — hidden field filled by automated bots
  if (input.website && input.website.trim().length > 0) {
    return { isSpam: true, reason: 'Honeypot field triggered' };
  }

  const combined = `${input.subject} ${input.message}`;
  const urls = combined.match(URL_RE) ?? [];
  if (urls.length > 3) {
    return { isSpam: true, reason: 'Excessive external URL count in message' };
  }

  // 2. Classic SEO/crypto spam phrase checks
  if (/\b(viagra|casino\s+bonus|crypto\s+airdrop|guaranteed\s+roi|buy\s+backlinks)\b/i.test(combined)) {
    return { isSpam: true, reason: 'Automated promotional spam pattern detected' };
  }

  // 3. Repeated character flooding
  if (/(.)\1{14,}/.test(input.message)) {
    return { isSpam: true, reason: 'Excessive repeated characters detected' };
  }

  return { isSpam: false };
}
