import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Archive,
  Check,
  FolderGit2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import type { ProjectCaseStudy } from '../../data/portfolioData';
import {
  ApiClientError,
  adminApi,
  type AdminAuthResult,
  type AdminContactMessage,
} from '../../services/apiClient';
import { GlassPanel, HexButton } from '../hud';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectCaseStudy[];
  onProjectsUpdated: () => void;
}

/**
 * Optional private SPIDER OS Owner/Admin Dashboard Modal.
 * Keeps short-lived JWT access token strictly in React memory (never localStorage),
 * paired with HttpOnly SameSite=Strict refresh cookie rotation.
 * Public visitors never need accounts to access the portfolio, game, or KAREN AI.
 */
export function AdminDashboardModal({
  isOpen,
  onClose,
  projects,
  onProjectsUpdated,
}: AdminDashboardModalProps) {
  const [auth, setAuth] = useState<AdminAuthResult | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'messages' | 'projects'>('messages');
  const [messages, setMessages] = useState<AdminContactMessage[]>([]);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [subtitleDraft, setSubtitleDraft] = useState('');

  const loadMessages = async (token: string) => {
    const list = await adminApi.getMessages(token);
    setMessages(list);
  };

  useEffect(() => {
    if (!isOpen || !auth?.accessToken) return;
    void loadMessages(auth.accessToken).catch((err) => {
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    });
  }, [isOpen, auth?.accessToken]);

  if (!isOpen) return null;

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await adminApi.login(email.trim(), password);
      setAuth(session);
      setPassword('');
      await loadMessages(session.accessToken);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Admin login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setError(null);
    try {
      const rotated = await adminApi.refresh();
      setAuth(rotated);
      await loadMessages(rotated.accessToken);
    } catch (err) {
      setAuth(null);
      setError(err instanceof ApiClientError ? err.message : 'Session expired; please log in again');
    }
  };

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } finally {
      setAuth(null);
      setMessages([]);
      setError(null);
    }
  };

  const handleMessageStatus = async (
    signalId: string,
    status: 'read' | 'archived' | 'spam',
  ) => {
    if (!auth) return;
    try {
      const updated = await adminApi.updateMessageStatus(auth.accessToken, signalId, status);
      setMessages((prev) => prev.map((m) => (m.signalId === signalId ? updated : m)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleDeleteMessage = async (signalId: string) => {
    if (!auth) return;
    try {
      await adminApi.deleteMessage(auth.accessToken, signalId);
      setMessages((prev) => prev.filter((m) => m.signalId !== signalId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete message');
    }
  };

  const handleSaveProjectSubtitle = async (slug: string) => {
    if (!auth || subtitleDraft.trim().length < 5) return;
    try {
      await adminApi.updateProject(auth.accessToken, slug, { subtitle: subtitleDraft.trim() });
      setEditingSlug(null);
      onProjectsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update project');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Private Admin Console"
      className="fixed inset-0 z-50 flex items-center justify-center bg-void/85 p-4 backdrop-blur-md"
    >
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-spider-red/50 bg-hud p-6 shadow-[0_0_40px_rgba(255,0,60,0.2)]">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-spider-red" />
            <div>
              <h2 className="font-display text-lg uppercase tracking-wider text-ink-primary">
                SPIDER OS // Private Admin Console
              </h2>
              <p className="font-mono text-[10px] text-ink-secondary">
                RBAC Protected • In-Memory JWT Access + HttpOnly Refresh Cookie
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin console"
            className="rounded-sm border border-white/15 bg-void p-1.5 text-ink-secondary hover:border-spider-red hover:text-spider-red"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-sm border border-spider-red/50 bg-spider-red/15 px-3 py-2 font-mono text-xs text-ink-primary">
            <AlertTriangle className="h-4 w-4 shrink-0 text-spider-red" />
            <span>{error}</span>
          </div>
        )}

        {!auth ? (
          <form onSubmit={handleLogin} className="mx-auto max-w-md space-y-4 py-4">
            <div className="flex items-center gap-2 font-mono text-xs text-holo-cyan">
              <Lock className="h-4 w-4" />
              <span>OWNER AUTHENTICATION REQUIRED</span>
            </div>
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-secondary"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-sm border border-white/15 bg-void px-3 py-2 font-mono text-xs text-ink-primary focus:border-holo-cyan focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-secondary"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-sm border border-white/15 bg-void px-3 py-2 font-mono text-xs text-ink-primary focus:border-holo-cyan focus:outline-none"
              />
            </div>
            <HexButton type="submit" variant="red" size="md" disabled={loading}>
              {loading ? 'Verifying...' : 'Unlock Admin Console'}
            </HexButton>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-holo-cyan/25 bg-void/70 px-3 py-2 font-mono text-xs">
              <span className="text-holo-cyan">
                Signed in as {auth.user.email} ({auth.user.role.toUpperCase()})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleRefresh()}
                  className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-2 py-1 text-[10px] uppercase text-ink-secondary hover:border-holo-cyan hover:text-holo-cyan"
                >
                  <RefreshCw className="h-3 w-3" />
                  Rotate Token
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center gap-1 rounded-sm border border-spider-red/40 px-2 py-1 text-[10px] uppercase text-spider-red hover:bg-spider-red/15"
                >
                  <LogOut className="h-3 w-3" />
                  Logout
                </button>
              </div>
            </div>

            <div className="flex gap-2 border-b border-white/10 pb-2 font-mono text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('messages')}
                className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 ${
                  activeTab === 'messages'
                    ? 'bg-holo-cyan/20 text-holo-cyan border border-holo-cyan/50'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                Web Signals ({messages.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 ${
                  activeTab === 'projects'
                    ? 'bg-holo-cyan/20 text-holo-cyan border border-holo-cyan/50'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                <FolderGit2 className="h-3.5 w-3.5" />
                Projects ({projects.length})
              </button>
            </div>

            {activeTab === 'messages' ? (
              messages.length === 0 ? (
                <GlassPanel className="p-4 font-mono text-xs text-ink-secondary">
                  No Web Signals stored yet.
                </GlassPanel>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <GlassPanel key={msg.signalId} className="p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-sans text-sm font-semibold text-ink-primary">
                            {msg.subject}
                          </div>
                          <div className="font-mono text-[11px] text-holo-cyan">
                            {msg.senderName} &lt;{msg.senderEmail}&gt; •{' '}
                            <span className="uppercase text-comic-yellow">{msg.status}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 font-mono text-[10px]">
                          <button
                            type="button"
                            onClick={() => void handleMessageStatus(msg.signalId, 'read')}
                            className="inline-flex items-center gap-1 rounded-sm border border-holo-cyan/35 px-2 py-1 text-holo-cyan hover:bg-holo-cyan/15"
                          >
                            <Check className="h-3 w-3" /> Read
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleMessageStatus(msg.signalId, 'archived')}
                            className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-2 py-1 text-ink-secondary hover:text-ink-primary"
                          >
                            <Archive className="h-3 w-3" /> Archive
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteMessage(msg.signalId)}
                            className="inline-flex items-center gap-1 rounded-sm border border-spider-red/40 px-2 py-1 text-spider-red hover:bg-spider-red/15"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <p className="font-sans text-xs text-ink-secondary whitespace-pre-line">
                        {msg.message}
                      </p>
                    </GlassPanel>
                  ))}
                </div>
              )
            ) : (
              <div className="space-y-3">
                {projects.map((proj) => (
                  <GlassPanel key={proj.slug} className="p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-sans text-sm font-semibold text-ink-primary">
                          {proj.title}
                        </div>
                        <div className="font-mono text-[11px] text-ink-secondary">
                          {proj.subtitle}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSlug(proj.slug);
                          setSubtitleDraft(proj.subtitle);
                        }}
                        className="rounded-sm border border-holo-cyan/40 px-2.5 py-1 font-mono text-[10px] uppercase text-holo-cyan"
                      >
                        Edit Summary
                      </button>
                    </div>
                    {editingSlug === proj.slug && (
                      <div className="flex gap-2 pt-2">
                        <input
                          type="text"
                          value={subtitleDraft}
                          onChange={(e) => setSubtitleDraft(e.target.value)}
                          className="flex-1 rounded-sm border border-white/15 bg-void px-2.5 py-1.5 font-mono text-xs text-ink-primary"
                        />
                        <button
                          type="button"
                          onClick={() => void handleSaveProjectSubtitle(proj.slug)}
                          className="rounded-sm border border-holo-cyan bg-holo-cyan/20 px-3 py-1 font-mono text-xs text-holo-cyan"
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </GlassPanel>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
