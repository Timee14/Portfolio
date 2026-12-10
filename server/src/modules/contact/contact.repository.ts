import mongoose from 'mongoose';
import {
  ContactMessageModel,
  type ContactMessageRecord,
  type ContactMessageStatus,
} from './contact.model.js';

export interface IContactRepository {
  recordSignal(signal: ContactMessageRecord): Promise<'mongodb' | 'memory-fallback'>;
  listSignals(): Promise<ContactMessageRecord[]>;
  updateSignalStatus(signalId: string, status: ContactMessageStatus): Promise<ContactMessageRecord | null>;
  deleteSignal(signalId: string): Promise<boolean>;
}

export class InMemoryContactRepository implements IContactRepository {
  private readonly signals: ContactMessageRecord[] = [];

  async recordSignal(signal: ContactMessageRecord): Promise<'mongodb' | 'memory-fallback'> {
    this.signals.unshift(signal);
    return 'memory-fallback';
  }

  async listSignals(): Promise<ContactMessageRecord[]> {
    return [...this.signals];
  }

  async updateSignalStatus(
    signalId: string,
    status: ContactMessageStatus,
  ): Promise<ContactMessageRecord | null> {
    const idx = this.signals.findIndex((s) => s.signalId === signalId);
    if (idx === -1) return null;
    this.signals[idx] = { ...this.signals[idx], status };
    return this.signals[idx];
  }

  async deleteSignal(signalId: string): Promise<boolean> {
    const idx = this.signals.findIndex((s) => s.signalId === signalId);
    if (idx === -1) return false;
    this.signals.splice(idx, 1);
    return true;
  }
}

export class ResilientContactRepository implements IContactRepository {
  constructor(private readonly fallback: InMemoryContactRepository = new InMemoryContactRepository()) {}

  async recordSignal(signal: ContactMessageRecord): Promise<'mongodb' | 'memory-fallback'> {
    if (mongoose.connection.readyState === 1) {
      await ContactMessageModel.create(signal);
      return 'mongodb';
    }
    return this.fallback.recordSignal(signal);
  }

  async listSignals(): Promise<ContactMessageRecord[]> {
    if (mongoose.connection.readyState === 1) {
      const docs = await ContactMessageModel.find({})
        .sort({ receivedAt: -1 })
        .lean<ContactMessageRecord[]>();
      return docs;
    }
    return this.fallback.listSignals();
  }

  async updateSignalStatus(
    signalId: string,
    status: ContactMessageStatus,
  ): Promise<ContactMessageRecord | null> {
    if (mongoose.connection.readyState === 1) {
      const doc = await ContactMessageModel.findOneAndUpdate(
        { signalId },
        { $set: { status } },
        { new: true },
      ).lean<ContactMessageRecord | null>();
      return doc;
    }
    return this.fallback.updateSignalStatus(signalId, status);
  }

  async deleteSignal(signalId: string): Promise<boolean> {
    if (mongoose.connection.readyState === 1) {
      const res = await ContactMessageModel.deleteOne({ signalId });
      return (res.deletedCount ?? 0) > 0;
    }
    return this.fallback.deleteSignal(signalId);
  }
}
