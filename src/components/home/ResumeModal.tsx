import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, FileDown, FileText, X } from 'lucide-react';
import { ComicBubble, HexButton, HudPanel } from '../hud';
import { PORTFOLIO_DATA } from '../../data/portfolioData';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Spider-HUD Classified Dossier Modal with functional PDF resume download & inline preview.
 */
export function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  const { profile } = PORTFOLIO_DATA;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Resume dossier"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-void/85 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl"
          >
            <HudPanel
              title="Classified Dossier // Resume PDF"
              code="DOC-PDF"
              statusText="VERIFIED SOURCE"
              accent="yellow"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close resume dialog"
                className="absolute top-3 right-3 rounded-sm border border-white/15 bg-void/70 p-1.5 text-ink-secondary hover:border-holo-cyan hover:text-ink-primary transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-4">
                <ComicBubble variant="caption" speaker="VERIFIED DOSSIER">
                  {profile.name} — {profile.title} | Backend Engineering Intern (Stealth Startup) |
                  Enterprise RAG Knowledge Platform &amp; AI Agent Workflow Platform.
                </ComicBubble>

                <div className="overflow-hidden rounded-sm border border-holo-cyan/30 bg-void">
                  <iframe
                    title="Resume PDF Preview"
                    src={profile.resumePdfUrl}
                    className="h-[360px] w-full"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={profile.resumePdfUrl}
                      download="Shreyansh_Gupta_Resume.pdf"
                    >
                      <HexButton
                        variant="yellow"
                        size="sm"
                        icon={<FileDown className="w-3.5 h-3.5" />}
                      >
                        Download PDF
                      </HexButton>
                    </a>

                    <a
                      href={profile.resumePdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <HexButton
                        variant="cyan"
                        size="sm"
                        icon={<FileText className="w-3.5 h-3.5" />}
                      >
                        Open Full PDF
                      </HexButton>
                    </a>

                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-holo-cyan hover:underline"
                    >
                      GitHub (@Timee14)
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <HexButton variant="red" size="sm" onClick={onClose}>
                    Close
                  </HexButton>
                </div>
              </div>
            </HudPanel>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
