import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  Loader2,
  Mail,
  Radio,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ProfileData } from '../../data/portfolioData';
import { ApiClientError, contactApi, type ContactSubmissionResult } from '../../services/apiClient';
import { GlassPanel, HexButton, HudPanel } from '../hud';

interface WebSignalSectionProps {
  profile: ProfileData;
  onOpenResume: () => void;
}

interface FormState {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  website: string; // Honeypot field
}

const INITIAL_FORM: FormState = {
  senderName: '',
  senderEmail: '',
  subject: '',
  message: '',
  website: '',
};

/**
 * Phase 9 Web Signal Contact Section (#web-signal):
 * - Left column: SEND A WEB SIGNAL + verified GitHub, LinkedIn status, Email, and Resume links.
 * - Right column: Circular illuminated red web-shooter button inside holographic cyan rings
 *   displaying "FIRE WEB SHOOTER!", animating a spider-web burst and opening the validated form.
 */
export function WebSignalSection({ profile, onOpenResume }: WebSignalSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [shooterFired, setShooterFired] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<ContactSubmissionResult | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const linkedinItem = profile.socialLinks.find((l) => l.id === 'linkedin');

  const handleFireShooter = () => {
    setShooterFired(true);
    setFormOpen(true);
    setSubmitResult(null);
    setServerError(null);
    globalThis.setTimeout(() => setShooterFired(false), prefersReducedMotion ? 10 : 650);
  };

  const validateClientForm = (): string | null => {
    const name = form.senderName.trim();
    const email = form.senderEmail.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (name.length < 2 || name.length > 100) {
      return 'Please enter your name (2–100 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return 'Please enter a valid email address.';
    }
    if (subject.length < 3 || subject.length > 160) {
      return 'Please enter a subject (3–160 characters).';
    }
    if (message.length < 10 || message.length > 2000) {
      return 'Please write a message of at least 10 characters.';
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setServerError(null);

    const err = validateClientForm();
    if (err) {
      setValidationError(err);
      return;
    }

    setSubmitting(true);
    try {
      const result = await contactApi.submit({
        senderName: form.senderName.trim(),
        senderEmail: form.senderEmail.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
      });
      setSubmitResult(result);
      setForm(INITIAL_FORM);
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.statusCode === 0 || error.statusCode === 408) {
          setServerError(
            'Unable to reach the SPIDER OS contact server right now. Nothing was submitted or emailed — please use direct Email below or retry shortly.',
          );
        } else {
          setServerError(error.message);
        }
      } else {
        setServerError('Unexpected error submitting Web Signal. Please try direct email.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="web-signal"
      aria-labelledby="web-signal-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 pb-16 pt-4 sm:px-6 lg:px-8"
    >
      <HudPanel
        title="Web Signal // Direct Comms & Contact Array"
        code="SIGNAL-09"
        statusText={formOpen ? 'TRANSMITTER ARMED' : 'CHANNEL OPEN'}
        accent="red"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* LEFT COLUMN — SEND A WEB SIGNAL & VERIFIED CHANNELS */}
          <div className="space-y-5 lg:col-span-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-spider-red">
                <Radio className="h-4 w-4" />
                <span>{profile.availability}</span>
              </div>
              <h2
                id="web-signal-heading"
                className="font-comic text-3xl sm:text-5xl tracking-wider uppercase italic text-ink-primary"
              >
                SEND A <span className="text-spider-red">WEB SIGNAL</span>
              </h2>
              <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                Reaching out about backend engineering internships, distributed systems, AI agents, or
                full-time roles? Fire the web shooter to transmit a validated signal stored securely
                on SPIDER OS, or connect through the verified channels below.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {/* GitHub */}
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-2 rounded-sm border border-electric-blue/35 bg-void/80 px-3.5 py-2.5 font-mono text-xs text-ink-primary hover:border-holo-cyan transition-colors"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Github className="h-4 w-4 shrink-0 text-electric-blue" />
                  <span className="truncate">github.com/Timee14</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-holo-cyan opacity-75 group-hover:opacity-100" />
              </a>

              {/* Email */}
              <a
                href={`mailto:${profile.email}`}
                className="group flex items-center justify-between gap-2 rounded-sm border border-holo-cyan/35 bg-void/80 px-3.5 py-2.5 font-mono text-xs text-holo-cyan hover:border-holo-cyan transition-colors"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="truncate">{profile.email}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75 group-hover:opacity-100" />
              </a>

              {/* LinkedIn (honest verified unavailability unless provided) */}
              {linkedinItem?.url ? (
                <a
                  href={linkedinItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-sm border border-electric-blue/35 bg-void/80 px-3.5 py-2.5 font-mono text-xs text-ink-primary hover:border-holo-cyan"
                >
                  <span className="inline-flex items-center gap-2">
                    <Linkedin className="h-4 w-4 text-electric-blue" />
                    LinkedIn
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-holo-cyan" />
                </a>
              ) : (
                <div
                  title={linkedinItem?.statusNote}
                  className="flex items-center justify-between gap-2 rounded-sm border border-white/10 bg-void/50 px-3.5 py-2.5 font-mono text-xs text-ink-secondary"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Linkedin className="h-4 w-4 shrink-0 text-ink-secondary/60" />
                    <span className="truncate">LinkedIn (Unavailable)</span>
                  </span>
                  <span className="shrink-0 text-[10px] uppercase text-comic-yellow">Not in CV</span>
                </div>
              )}

              {/* Resume */}
              <div className="flex items-center justify-between gap-2 rounded-sm border border-spider-red/35 bg-void/80 px-3.5 py-2 font-mono text-xs text-ink-primary">
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center gap-2 text-left hover:text-comic-yellow transition-colors"
                >
                  <FileText className="h-4 w-4 shrink-0 text-spider-red" />
                  <span>Preview Resume</span>
                </button>
                <a
                  href={profile.resumePdfUrl}
                  download="Shreyansh_Gupta_Resume.pdf"
                  className="rounded-sm border border-white/15 bg-hud px-2 py-0.5 text-[10px] uppercase text-comic-yellow hover:border-comic-yellow"
                >
                  PDF
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN — WEB-SHOOTER TRIGGER OR OPEN CONTACT FORM */}
          <div className="lg:col-span-6">
            {!formOpen ? (
              <GlassPanel className="relative flex min-h-[300px] flex-col items-center justify-center overflow-hidden p-8 text-center">
                {/* Animated Spider-Web SVG Radial Backdrop */}
                <svg
                  viewBox="0 0 240 240"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 m-auto h-72 w-72 opacity-20 text-holo-cyan"
                >
                  <circle cx="120" cy="120" r="45" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 4" />
                  <circle cx="120" cy="120" r="80" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 5" />
                  <circle cx="120" cy="120" r="112" fill="none" stroke="currentColor" strokeWidth="0.7" />
                  <path
                    d="M120 8 V232 M8 120 H232 M38 38 L202 202 M202 38 L38 202"
                    stroke="currentColor"
                    strokeWidth="0.7"
                  />
                </svg>

                <div className="relative flex items-center justify-center">
                  {/* Outer Holographic Cyan Rings */}
                  <span
                    aria-hidden="true"
                    className={`absolute h-48 w-48 rounded-full border border-holo-cyan/40 ${
                      prefersReducedMotion ? '' : 'animate-[spin_14s_linear_infinite]'
                    }`}
                  >
                    <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-holo-cyan shadow-[0_0_8px_#00D9FF]" />
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute h-40 w-40 rounded-full border-2 border-dashed border-holo-cyan/55 shadow-[0_0_24px_rgba(0,217,255,0.22)]"
                  />

                  {/* Illuminated Red Circular Web-Shooter Button */}
                  <motion.button
                    type="button"
                    data-testid="fire-web-shooter-btn"
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                    onClick={handleFireShooter}
                    className="relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-comic-yellow/70 bg-gradient-to-br from-spider-red via-[#D90429] to-[#7A001E] text-center shadow-[0_0_32px_rgba(255,0,60,0.65),inset_0_0_16px_rgba(255,255,255,0.25)] transition-shadow hover:shadow-[0_0_44px_rgba(255,0,60,0.85),0_0_24px_rgba(0,217,255,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-holo-cyan"
                  >
                    <Send className="mb-1 h-5 w-5 text-comic-yellow" />
                    <span className="font-comic text-base leading-tight tracking-wider uppercase text-white">
                      FIRE WEB
                      <br />
                      SHOOTER!
                    </span>
                  </motion.button>
                </div>

                <p className="relative z-10 mt-8 font-mono text-[11px] uppercase tracking-widest text-holo-cyan">
                  Click to deploy encrypted signal composer
                </p>
              </GlassPanel>
            ) : (
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                animate={prefersReducedMotion ? undefined : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
              >
                <GlassPanel className="relative overflow-hidden border border-holo-cyan/35 p-5 sm:p-6">
                  {shooterFired && !prefersReducedMotion && (
                    <motion.div
                      initial={{ opacity: 0.85, scale: 0.4 }}
                      animate={{ opacity: 0, scale: 2.2 }}
                      transition={{ duration: 0.55 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 m-auto h-32 w-32 rounded-full border-4 border-holo-cyan"
                    />
                  )}

                  <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-holo-cyan">
                        WEB SIGNAL DISPATCHER
                      </div>
                      <h3 className="font-display text-lg uppercase tracking-wider text-ink-primary">
                        Direct Message Form
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      aria-label="Close web signal form"
                      className="rounded-sm border border-white/15 bg-void/80 p-1.5 text-ink-secondary hover:border-spider-red hover:text-spider-red"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {submitResult && (
                    <div
                      data-testid="contact-success-banner"
                      className="mb-4 rounded-sm border border-holo-cyan/45 bg-holo-cyan/10 p-3.5 font-mono text-xs text-ink-primary space-y-1"
                    >
                      <div className="flex items-center gap-2 font-bold text-holo-cyan">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        SIGNAL RECORDED ({submitResult.signalId.slice(0, 8)}...)
                      </div>
                      <p className="text-ink-secondary">
                        Storage: <span className="text-ink-primary">{submitResult.storage}</span> •
                        Email Alert:{' '}
                        <span className="text-comic-yellow">{submitResult.emailStatus}</span>
                      </p>
                      <p className="text-[11px] text-ink-secondary">{submitResult.notice}</p>
                    </div>
                  )}

                  {(validationError || serverError) && (
                    <div
                      data-testid="contact-error-banner"
                      role="alert"
                      className="mb-4 flex items-start gap-2 rounded-sm border border-spider-red/60 bg-spider-red/15 p-3 font-mono text-xs text-ink-primary"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-spider-red" />
                      <span>{validationError ?? serverError}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                    {/* Bot Honeypot (hidden cleanly from humans & screen readers) */}
                    <div aria-hidden="true" className="hidden">
                      <label htmlFor="signal-website">Website</label>
                      <input
                        id="signal-website"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-secondary"
                        >
                          Name *
                        </label>
                        <input
                          id="contact-name"
                          data-testid="contact-name-input"
                          type="text"
                          required
                          maxLength={100}
                          value={form.senderName}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, senderName: e.target.value }))
                          }
                          placeholder="Peter Parker / Recruiter"
                          className="w-full rounded-sm border border-white/15 bg-void/90 px-3 py-2 font-sans text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-holo-cyan focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-secondary"
                        >
                          Email *
                        </label>
                        <input
                          id="contact-email"
                          data-testid="contact-email-input"
                          type="email"
                          required
                          maxLength={150}
                          value={form.senderEmail}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, senderEmail: e.target.value }))
                          }
                          placeholder="name@company.com"
                          className="w-full rounded-sm border border-white/15 bg-void/90 px-3 py-2 font-sans text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-holo-cyan focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-secondary"
                      >
                        Subject *
                      </label>
                      <input
                        id="contact-subject"
                        data-testid="contact-subject-input"
                        type="text"
                        required
                        maxLength={160}
                        value={form.subject}
                        onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                        placeholder="Backend Engineering Opportunity / Collaboration"
                        className="w-full rounded-sm border border-white/15 bg-void/90 px-3 py-2 font-sans text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-holo-cyan focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-secondary"
                      >
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        data-testid="contact-message-input"
                        required
                        rows={4}
                        maxLength={2000}
                        value={form.message}
                        onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                        placeholder="Share opportunity details, project scope, or interview scheduling..."
                        className="w-full rounded-sm border border-white/15 bg-void/90 px-3 py-2 font-sans text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-holo-cyan focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-ink-secondary">
                        <ShieldCheck className="h-3.5 w-3.5 text-holo-cyan" />
                        Redis rate-limited • Sanitized • Stored in MongoDB
                      </span>

                      <HexButton
                        type="submit"
                        variant="red"
                        size="md"
                        disabled={submitting}
                        icon={
                          submitting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )
                        }
                      >
                        {submitting ? 'Transmitting...' : 'Transmit Signal'}
                      </HexButton>
                    </div>
                  </form>
                </GlassPanel>
              </motion.div>
            )}
          </div>
        </div>
      </HudPanel>
    </section>
  );
}
