import { useState } from 'react';
import { ExternalLink, Eye, EyeOff, FileDown, FileText } from 'lucide-react';
import type { ProfileData } from '../../data/portfolioData';
import { ComicBubble, GlassPanel, HexButton } from '../hud';

interface ClassifiedDossierSectionProps {
  profile: ProfileData;
}

/**
 * 7. Classified Dossier — Resume
 * Functional PDF download + toggleable inline PDF preview.
 */
export function ClassifiedDossierSection({ profile }: ClassifiedDossierSectionProps) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <section
      id="resume"
      aria-labelledby="resume-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-holo-cyan/25 pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-comic-yellow">
            SEC-07 // CLASSIFIED DOSSIER
          </span>
          <h2
            id="resume-heading"
            className="mt-1 font-display text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary"
          >
            Resume &amp; Dossier
          </h2>
        </div>
        <span className="font-mono text-xs text-holo-cyan">PDF READY FOR DOWNLOAD</span>
      </div>

      <div className="border border-comic-yellow/35 bg-hud/90 p-6 shadow-hud-cyan space-y-5">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-comic-yellow">
              <FileText className="h-4 w-4" />
              <span>SHREYANSH_GUPTA_RESUME.PDF</span>
            </div>
            <p className="font-sans text-sm sm:text-base leading-relaxed text-ink-primary">
              Download the complete verified engineering resume covering Shreyansh Gupta’s
              Backend Engineering internship, Enterprise RAG Knowledge Platform, AI Agent Workflow
              Platform, technical arsenal, education, and competitive achievements.
            </p>
            <ComicBubble variant="caption" speaker="AVAILABILITY">
              {profile.availability}
            </ComicBubble>
          </div>

          <GlassPanel className="p-5 flex flex-col gap-3">
            <a
              href={profile.resumePdfUrl}
              download="Shreyansh_Gupta_Resume.pdf"
              className="w-full"
            >
              <HexButton
                variant="yellow"
                size="md"
                className="w-full"
                icon={<FileDown className="h-4 w-4" />}
              >
                Download Resume PDF
              </HexButton>
            </a>

            <HexButton
              variant="cyan"
              size="md"
              className="w-full"
              onClick={() => setShowPreview((prev) => !prev)}
              icon={showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            >
              {showPreview ? 'Hide PDF Preview' : 'Preview Resume Inline'}
            </HexButton>

            <a
              href={profile.resumePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 pt-1 font-mono text-xs text-holo-cyan hover:underline"
            >
              Open PDF in New Tab
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </GlassPanel>
        </div>

        {showPreview && (
          <div className="overflow-hidden rounded-sm border border-holo-cyan/40 bg-void">
            <iframe
              title="Shreyansh Gupta Resume PDF Preview"
              src={profile.resumePdfUrl}
              className="h-[640px] w-full"
            />
          </div>
        )}
      </div>
    </section>
  );
}
