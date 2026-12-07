import type { ReactNode } from 'react';

interface ChromaticTextProps {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'span' | 'div';
  intensity?: 'subtle' | 'strong';
  interactive?: boolean;
  className?: string;
}

/**
 * Subtle Spider-Verse RGB chromatic aberration wrapper for display typography.
 * Keeps offsets to 1-1.5px so text stays sharp and comfortable to read.
 */
export function ChromaticText({
  children,
  as: Tag = 'span',
  intensity = 'subtle',
  interactive = false,
  className = '',
}: ChromaticTextProps) {
  const baseClass =
    intensity === 'strong' ? 'chromatic-text-strong' : 'chromatic-text';

  return (
    <Tag
      className={`relative inline-block ${baseClass} ${
        interactive
          ? 'transition-transform duration-200 hover:translate-x-[1px] hover:chromatic-text-strong'
          : ''
      } ${className}`}
    >
      {children}
    </Tag>
  );
}
