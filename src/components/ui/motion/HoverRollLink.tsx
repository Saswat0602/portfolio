'use client';

import React from 'react';
import Link from 'next/link';

interface HoverRollTextProps {
  text: string;
  className?: string;
  active?: boolean;
}

export function HoverRollText({ text, className = '', active = false }: HoverRollTextProps) {
  return (
    <span className={`group relative inline-flex overflow-hidden font-medium leading-none select-none ${className}`}>
      {/* Top text (rolls up on hover) */}
      <span className="block transition-transform duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        {text}
      </span>
      {/* Bottom text (rolls in from bottom on hover) */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 block transition-transform duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:hidden ${
          active ? 'text-theme-accent' : 'text-theme-primary'
        }`}
      >
        {text}
      </span>
    </span>
  );
}

interface HoverRollLinkProps {
  href: string;
  label: string;
  className?: string;
  target?: string;
  rel?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  icon?: React.ReactNode;
}

export function HoverRollLink({
  href,
  label,
  className = '',
  target,
  rel,
  onClick,
  icon,
}: HoverRollLinkProps) {
  const isExternal = href.startsWith('http') || target === '_blank';

  const content = (
    <span className="inline-flex items-center gap-1.5">
      {icon}
      <HoverRollText text={label} />
    </span>
  );

  if (isExternal) {
    return (
      <a
        href={href}
        target={target}
        rel={rel || (target === '_blank' ? 'noopener noreferrer' : undefined)}
        onClick={onClick}
        className={`group relative inline-flex items-center overflow-hidden transition-colors ${className}`}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group relative inline-flex items-center overflow-hidden transition-colors ${className}`}
    >
      {content}
    </Link>
  );
}
