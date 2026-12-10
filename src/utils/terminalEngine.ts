import type { PortfolioPayload } from '../data/portfolioData';

export const ALLOWED_TERMINAL_COMMANDS = [
  'help',
  'whoami',
  'skills',
  'projects',
  'experience',
  'education',
  'resume',
  'github',
  'arcade',
  'contact',
  'clear',
] as const;

export type AllowedTerminalCommand = (typeof ALLOWED_TERMINAL_COMMANDS)[number];

export interface TerminalCommandResult {
  handled: boolean;
  clear?: boolean;
  outputLines: string[];
  action?: 'open-resume' | 'scroll-arcade' | 'scroll-contact';
  externalUrl?: string;
}

/**
 * Pure allowlist-based simulated Spider-OS terminal command interpreter.
 * Rejects all unrecognized inputs and never executes system commands or eval().
 */
export function executeSpiderTerminalCommand(
  rawInput: string,
  portfolio: PortfolioPayload,
): TerminalCommandResult {
  const normalized = rawInput.trim().toLowerCase().split(/\s+/)[0] ?? '';

  if (!normalized) {
    return { handled: true, outputLines: [] };
  }

  switch (normalized as AllowedTerminalCommand) {
    case 'help':
      return {
        handled: true,
        outputLines: [
          'SPIDER-OS INTERACTIVE CLI (PREDEFINED COMMANDS ONLY):',
          '  help        Show available commands',
          '  whoami      Display verified identity & engineering focus',
          '  skills      List grouped technical skills from Spider Arsenal',
          '  projects    List verified portfolio projects & repositories',
          '  experience  Show verified Backend Engineering Internship log',
          '  education   Show degree, college, CGPA & certifications',
          '  resume      Open downloadable/previewable PDF resume',
          '  github      Show verified GitHub URL (@Timee14)',
          '  arcade      Jump to SPIDER-MAN: ACROSS THE CODE-VERSE',
          '  contact     Jump to SEND A WEB SIGNAL contact section',
          '  clear       Clear terminal output buffer',
        ],
      };

    case 'whoami':
      return {
        handled: true,
        outputLines: [
          `${portfolio.profile.name} — ${portfolio.profile.title}`,
          `Education : ${portfolio.profile.specialization}`,
          `DSA Solved: ${portfolio.profile.dsaSolved} problems`,
          `Interests : ${portfolio.profile.careerGoals.join(', ')}`,
          `Status    : ${portfolio.profile.availability}`,
        ],
      };

    case 'skills':
      return {
        handled: true,
        outputLines: portfolio.skillCategories.map((cat) => {
          const names = portfolio.skills
            .filter((s) => s.categoryId === cat.id)
            .map((s) => s.name)
            .join(', ');
          return `[${cat.title.toUpperCase()}] ${names}`;
        }),
      };

    case 'projects':
      return {
        handled: true,
        outputLines: portfolio.projects.map(
          (p) =>
            `• ${p.title} (${p.techStack.join(', ')}) -> ${p.githubUrl ?? 'GitHub unavailable'}`,
        ),
      };

    case 'experience':
      return {
        handled: true,
        outputLines: portfolio.experience.flatMap((exp) => [
          `${exp.role} @ ${exp.company} (${exp.period} | ${exp.location})`,
          ...exp.highlights.slice(0, 4).map((h) => `  - ${h}`),
        ]),
      };

    case 'education':
      return {
        handled: true,
        outputLines: [
          ...portfolio.education.map(
            (ed) => `• ${ed.degree} — ${ed.institution} (${ed.year})${ed.score ? ` | ${ed.score}` : ''}`,
          ),
          ...portfolio.achievements.map(
            (a) => `★ [${a.category}] ${a.title} (${a.issuerOrPlatform})`,
          ),
        ],
      };

    case 'resume':
      return {
        handled: true,
        action: 'open-resume',
        outputLines: [
          `Opening Verified Resume Modal (${portfolio.profile.resumePdfUrl})...`,
        ],
      };

    case 'github':
      return {
        handled: true,
        externalUrl: portfolio.profile.githubUrl,
        outputLines: [
          `Verified GitHub Profile: ${portfolio.profile.githubUrl}`,
          '(Click link above or visit directly in a new tab)',
        ],
      };

    case 'arcade':
      return {
        handled: true,
        action: 'scroll-arcade',
        outputLines: ['Launching HUD jump to #spider-arcade (ACROSS THE CODE-VERSE)...'],
      };

    case 'contact':
      return {
        handled: true,
        action: 'scroll-contact',
        outputLines: ['Deploying scroll lock to #web-signal (Direct Comms)...'],
      };

    case 'clear':
      return {
        handled: true,
        clear: true,
        outputLines: [],
      };

    default:
      return {
        handled: false,
        outputLines: [
          `Command "${normalized}" is not allowed or unrecognized. Only predefined safe commands run here. Type "help".`,
        ],
      };
  }
}
