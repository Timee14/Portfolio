import mongoose, { Schema } from 'mongoose';

export type ContactMessageStatus = 'new' | 'read' | 'archived' | 'spam';
export type EmailNotificationStatus = 'sent' | 'not_configured' | 'failed';

export interface ContactMessageRecord {
  signalId: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  emailStatus: EmailNotificationStatus;
  ipHash: string;
  receivedAt: string;
}

const contactMessageSchema = new Schema<ContactMessageRecord>(
  {
    signalId: { type: String, required: true, unique: true, index: true },
    senderName: { type: String, required: true, maxlength: 100 },
    senderEmail: { type: String, required: true, maxlength: 150 },
    subject: { type: String, required: true, maxlength: 160 },
    message: { type: String, required: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['new', 'read', 'archived', 'spam'],
      default: 'new',
      index: true,
    },
    emailStatus: {
      type: String,
      enum: ['sent', 'not_configured', 'failed'],
      default: 'not_configured',
    },
    ipHash: { type: String, required: true },
    receivedAt: { type: String, required: true },
  },
  {
    timestamps: true,
    collection: 'contact_messages',
  },
);

export const ContactMessageModel =
  (mongoose.models.ContactMessage as mongoose.Model<ContactMessageRecord> | undefined) ??
  mongoose.model<ContactMessageRecord>('ContactMessage', contactMessageSchema);
