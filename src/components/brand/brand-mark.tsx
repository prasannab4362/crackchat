import { cn } from '@/lib/utils';
import { BRAND } from '@/config/brand';

/**
 * CrackChat logo mark — a burgundy rounded square with a cream "C" shaped like a speech bubble and a dusty-pink message dot. Pure SVG with fixed brand colours
 * so it reads the same in light and dark mode and on any accent theme.
 * `src/app/icon.tsx` draws the same mark for the favicon.
 */
export function BrandMark({
  className,
  title = BRAND.name,
}: {
  className?: string;
  title?: string;
}) {
  const { burgundy, cream, dustyPink } = BRAND.colors;
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label={title}
      className={cn('size-8 shrink-0', className)}
    >
      <rect width="64" height="64" rx="15" fill={burgundy} />
      <path
        d="M43.5 21.4A15 15 0 1 0 43.5 40.6"
        fill="none"
        stroke={cream}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M18.5 40.5 12.5 53 27 46.5Z"
        fill={cream}
        stroke={cream}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="43.5" cy="31" r="4.4" fill={dustyPink} />
    </svg>
  );
}

/** Logo mark + wordmark, for headers and brand panels. */
export function BrandLogo({
  className,
  markClassName,
  textClassName,
}: {
  className?: string;
  markClassName?: string;
  textClassName?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <BrandMark className={markClassName} />
      <span
        className={cn(
          'text-foreground text-base font-semibold tracking-tight',
          textClassName
        )}
      >
        {BRAND.name}
      </span>
    </span>
  );
}
