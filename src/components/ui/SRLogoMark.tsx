import { useId } from 'react';

export type SRLogoVariant =
  | 'monolith'
  | 'ribbon'
  | 'slash'
  | 'stencil'
  | 'badge'
  | 'folded';

export interface SRLogoMarkProps {
  /** Geometric mark variant from the SR Identity spec. Defaults to 'monolith'. */
  variant?: SRLogoVariant;
  /** Primary foreground color. Defaults to 'currentColor' so parent text classes theme it. */
  ink?: string;
  /** Secondary accent color. Defaults to the theme accent CSS variable. */
  accent?: string;
  /** Render the signature dual-tone highlight instead of strict monochrome. */
  dualTone?: boolean;
  /** Enables subtle CSS hover motion (automatically disabled under prefers-reduced-motion). */
  interactive?: boolean;
  className?: string;
  ariaLabel?: string;
}

interface MarkGeometryProps {
  ink: string;
  accentFill: string;
  accent: string;
  dualTone: boolean;
  interactive: boolean;
}

const HOVER_TRANSITION =
  'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:group-hover/sr:translate-x-0 motion-reduce:group-hover/sr:translate-y-0 motion-reduce:group-hover/sr:scale-100';

function MonolithMark({ ink, accentFill, interactive }: MarkGeometryProps) {
  return (
    <g>
      <path
        d="M 52.5 23.5 H 33 A 13.25 13.25 0 0 0 33 50 H 36 A 13.25 13.25 0 0 1 36 76.5 H 15.5"
        stroke={ink}
        strokeWidth="11"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <rect x="64" y="18" width="11" height="64" fill={ink} />
      <path
        d="M 69.5 23.5 H 86 A 13.5 13.5 0 0 1 86 50.5 H 69.5"
        stroke={ink}
        strokeWidth="11"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <polygon
        points="81.5,59 94,59 106,82 93.5,82"
        fill={accentFill}
        className={
          interactive
            ? `${HOVER_TRANSITION} group-hover/sr:translate-x-[2.5px] group-hover/sr:translate-y-[2px]`
            : undefined
        }
      />
    </g>
  );
}

function RibbonMark({ ink, accentFill, interactive }: MarkGeometryProps) {
  return (
    <g>
      <path
        d="M 49 23 H 32 A 13.5 13.5 0 0 0 32 50 H 35.5 A 13.5 13.5 0 0 1 35.5 77 H 18.5 M 35.5 77 H 58 Q 66 77 66 69 V 23 H 85 A 14 14 0 0 1 85 51 H 75.5"
        stroke={ink}
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 85 59.5 L 101.5 77"
        stroke={accentFill}
        strokeWidth="10"
        strokeLinecap="round"
        className={
          interactive
            ? `${HOVER_TRANSITION} group-hover/sr:translate-x-[2px] group-hover/sr:translate-y-[1.5px]`
            : undefined
        }
      />
    </g>
  );
}

function SlashMark({ ink, accentFill, interactive }: MarkGeometryProps) {
  return (
    <g>
      <path
        d="M 41.5 22.5 H 25.5 A 11.25 13.75 0 0 0 25.5 50 H 28.5 A 11.25 13.75 0 0 1 28.5 77.5 H 11"
        stroke={ink}
        strokeWidth="9"
        strokeLinecap="butt"
        className={
          interactive
            ? `${HOVER_TRANSITION} group-hover/sr:-translate-x-[1.5px]`
            : undefined
        }
      />
      <polygon
        points="63,16 70,16 53,84 46,84"
        fill={accentFill}
        className={
          interactive
            ? `${HOVER_TRANSITION} group-hover/sr:translate-x-[1.2px] group-hover/sr:-translate-y-[3.5px]`
            : undefined
        }
      />
      <g
        className={
          interactive
            ? `${HOVER_TRANSITION} group-hover/sr:translate-x-[1.5px]`
            : undefined
        }
      >
        <rect x="74" y="18" width="9" height="64" fill={ink} />
        <path
          d="M 78.5 22.5 H 93 A 11.5 13.75 0 0 1 93 50 H 78.5"
          stroke={ink}
          strokeWidth="9"
          strokeLinecap="butt"
        />
        <polygon points="88.5,52 98,52 109.5,82 100,82" fill={ink} />
      </g>
    </g>
  );
}

function StencilMark({ ink, accentFill, interactive }: MarkGeometryProps) {
  return (
    <g>
      <path d="M 36.5 22.75 H 52.5" stroke={ink} strokeWidth="9.5" strokeLinecap="butt" />
      <path
        d="M 33 22.75 A 13.625 13.625 0 0 0 33 50"
        stroke={ink}
        strokeWidth="9.5"
        strokeLinecap="butt"
      />
      <path
        d="M 36.5 50 A 13.625 13.625 0 0 1 36.5 77.25"
        stroke={ink}
        strokeWidth="9.5"
        strokeLinecap="butt"
      />
      <path d="M 15.5 77.25 H 33" stroke={ink} strokeWidth="9.5" strokeLinecap="butt" />
      <rect x="64" y="18" width="9.5" height="64" fill={ink} />
      <path
        d="M 77 22.75 H 86 A 14.125 14.125 0 0 1 86 51 H 77"
        stroke={ink}
        strokeWidth="9.5"
        strokeLinecap="butt"
      />
      <polygon points="78,57.5 89.5,57.5 98,70 86.5,70" fill={ink} />
      <circle
        cx="100.5"
        cy="77.25"
        r="5"
        fill={accentFill}
        style={{ transformOrigin: '100.5px 77.25px' }}
        className={
          interactive
            ? `${HOVER_TRANSITION} group-hover/sr:translate-x-[2px] group-hover/sr:translate-y-[1.5px] group-hover/sr:scale-110`
            : undefined
        }
      />
    </g>
  );
}

function BadgeMark({ ink, accent, dualTone, interactive }: MarkGeometryProps) {
  const uid = useId();
  const maskId = `sr-badge-mask-${uid}`;
  const clipId = `sr-badge-clip-${uid}`;

  return (
    <g
      style={{ transformOrigin: '60px 50px' }}
      className={interactive ? `${HOVER_TRANSITION} group-hover/sr:scale-[1.035]` : undefined}
    >
      <defs>
        <mask id={maskId}>
          <rect x="14" y="4" width="92" height="92" rx="22" fill="#FFFFFF" />
          <path
            d="M 53.5 30.75 H 37.5 A 9.5 9.625 0 0 0 37.5 50 H 41.5 A 9.5 9.625 0 0 1 41.5 69.25 H 25.5"
            stroke="#000000"
            strokeWidth="9.5"
            strokeLinecap="butt"
          />
          <rect x="63" y="26" width="9.5" height="48" fill="#000000" />
          <path
            d="M 67.75 30.75 H 80 A 10 10.25 0 0 1 80 51.25 H 67.75"
            stroke="#000000"
            strokeWidth="9.5"
            strokeLinecap="butt"
          />
          <polygon points="75.5,52 86,52 96,74 85.5,74" fill="#000000" />
          {dualTone && <path d="M 80 2 L 108 30" stroke="#000000" strokeWidth="3.5" />}
        </mask>
        <clipPath id={clipId}>
          <rect x="14" y="4" width="92" height="92" rx="22" />
        </clipPath>
      </defs>

      <g mask={`url(#${maskId})`} clipPath={`url(#${clipId})`}>
        <rect x="14" y="4" width="92" height="92" fill={ink} />
        {dualTone && <polygon points="82,4 106,4 106,28" fill={accent} />}
      </g>
    </g>
  );
}

function FoldedMark({ ink, accent, dualTone, interactive }: MarkGeometryProps) {
  const recessedFill = dualTone ? accent : ink;
  const recessedOpacity = dualTone ? 0.88 : 0.42;

  return (
    <g>
      <g
        fill={recessedFill}
        fillOpacity={recessedOpacity}
        className={
          interactive
            ? `${HOVER_TRANSITION} group-hover/sr:translate-x-[1.6px] group-hover/sr:translate-y-[1.4px]`
            : undefined
        }
      >
        <polygon points="14,18 26,30 26,44 14,56" />
        <polygon points="42,56 54,44 54,82 42,70" />
        <polygon points="64,18 106,18 94,30 76,30" />
        <polygon points="76,44 94,44 106,56 76,56" />
      </g>
      <g
        fill={ink}
        className={
          interactive
            ? `${HOVER_TRANSITION} group-hover/sr:-translate-x-[1.4px] group-hover/sr:-translate-y-[1.2px]`
            : undefined
        }
      >
        <polygon points="14,18 54,18 46,30 26,30" />
        <polygon points="14,56 26,44 54,44 42,56" />
        <polygon points="22,70 42,70 54,82 14,82" />
        <polygon points="64,18 76,30 76,82 64,82" />
        <polygon points="94,30 106,18 106,56 94,44" />
        <polygon points="80,56 93.5,56 106,82 92.5,82" />
      </g>
    </g>
  );
}

const VARIANT_RENDERERS: Record<SRLogoVariant, React.FC<MarkGeometryProps>> = {
  monolith: MonolithMark,
  ribbon: RibbonMark,
  slash: SlashMark,
  stencil: StencilMark,
  badge: BadgeMark,
  folded: FoldedMark,
};

/**
 * Pure architectural "SR" vector monogram component on a uniform 120x100 viewBox.
 * Renders cleanly at navigation and favicon scales with currentColor + CSS accent tokens.
 */
export function SRLogoMark({
  variant = 'monolith',
  ink = 'currentColor',
  accent = 'var(--color-accent)',
  dualTone = true,
  interactive = false,
  className = '',
  ariaLabel,
}: SRLogoMarkProps) {
  const accentFill = dualTone ? accent : ink;
  const Renderer = VARIANT_RENDERERS[variant];
  const groupClass = interactive ? 'group/sr' : '';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 100"
      fill="none"
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      className={`block overflow-visible select-none ${groupClass} ${className}`.trim()}
    >
      <Renderer
        ink={ink}
        accentFill={accentFill}
        accent={accent}
        dualTone={dualTone}
        interactive={interactive}
      />
    </svg>
  );
}
