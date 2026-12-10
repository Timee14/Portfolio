import { createHash, randomUUID } from 'node:crypto';
import { logger } from '../../config/logger.js';
import {
  NotFoundError,
  TooManyRequestsError,
  ValidationError,
} from '../../middleware/errorHandler.js';
import type { EmailSender } from './contact.email.js';
import { NodemailerContactEmailSender } from './contact.email.js';
import type { ContactMessageStatus } from './contact.model.js';
import { RedisContactRateLimiter } from './contact.rateLimit.js';
import type { IContactRepository } from './contact.repository.js';
import {
  evaluateSpamSignals,
  sanitizeMessageBody,
  sanitizeText,
} from './contact.sanitizer.js';

export interface WebSignalInput {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  website?: string;
}

export class ContactService {
  constructor(
    private readonly repository: IContactRepository,
    private readonly rateLimiter: RedisContactRateLimiter = new RedisContactRateLimiter(),
    private readonly emailSender: EmailSender = new NodemailerContactEmailSender(),
  ) {}

  async submitWebSignal(input: WebSignalInput, requestId: string, clientIp = 'unknown') {
    const rate = await this.rateLimiter.consumeRateSlot(clientIp);
    if (!rate.allowed) {
      throw new TooManyRequestsError(
        'CONTACT_RATE_LIMIT_EXCEEDED',
        'Too many Web Signals transmitted from your address. Please try again in a few minutes.',
      );
    }

    const spamCheck = evaluateSpamSignals(input);
    if (spamCheck.isSpam) {
      throw new ValidationError(
        `Web Signal blocked by spam protection: ${spamCheck.reason ?? 'invalid submission'}.`,
      );
    }

    const sanitizedName = sanitizeText(input.senderName);
    const sanitizedEmail = sanitizeText(input.senderEmail).toLowerCase();
    const sanitizedSubject = sanitizeText(input.subject);
    const sanitizedMessage = sanitizeMessageBody(input.message);

    if (
      sanitizedName.length < 2 ||
      sanitizedSubject.length < 3 ||
      sanitizedMessage.length < 10
    ) {
      throw new ValidationError(
        'Message fields contained insufficient valid text after input sanitization.',
      );
    }

    const isDuplicate = await this.rateLimiter.checkAndMarkDuplicate(
      sanitizedEmail,
      sanitizedMessage,
    );
    if (isDuplicate) {
      throw new ValidationError(
        'Duplicate Web Signal detected shortly after a recent submission. Please wait before re-sending.',
      );
    }

    const signalId = randomUUID();
    const receivedAt = new Date().toISOString();
    const ipHash = createHash('sha256').update(clientIp).digest('hex').slice(0, 16);

    const emailOutcome = await this.emailSender.sendContactAlert({
      signalId,
      senderName: sanitizedName,
      senderEmail: sanitizedEmail,
      subject: sanitizedSubject,
      message: sanitizedMessage,
    });

    const storage = await this.repository.recordSignal({
      signalId,
      senderName: sanitizedName,
      senderEmail: sanitizedEmail,
      subject: sanitizedSubject,
      message: sanitizedMessage,
      status: 'new',
      emailStatus: emailOutcome.emailStatus,
      ipHash,
      receivedAt,
    });

    logger.info('Web signal stored', {
      requestId,
      signalId,
      storage,
      emailStatus: emailOutcome.emailStatus,
      rateLimiterBackend: rate.backend,
    });

    return {
      signalId,
      receivedAt,
      status: 'queued',
      stored: true,
      storage,
      emailSent: emailOutcome.emailSent,
      emailStatus: emailOutcome.emailStatus,
      notice: emailOutcome.detail,
    };
  }

  async listSignalsForAdmin() {
    return this.repository.listSignals();
  }

  async updateSignalStatusForAdmin(signalId: string, status: ContactMessageStatus) {
    const updated = await this.repository.updateSignalStatus(signalId, status);
    if (!updated) {
      throw new NotFoundError(`Contact message not found: ${signalId}`);
    }
    return updated;
  }

  async deleteSignalForAdmin(signalId: string) {
    const deleted = await this.repository.deleteSignal(signalId);
    if (!deleted) {
      throw new NotFoundError(`Contact message not found: ${signalId}`);
    }
    return { signalId, deleted: true };
  }
}
