import { cn } from '@/lib/utils';
import { BRAND } from '@/config/brand';

/**
 * CrackChat logo mark: two overlapping chat bubbles (a warm welcome), a
 * cream one in front of a dusty-pink one, with a burgundy C cut into the
 * front bubble. Pure SVG with fixed brand colours so it reads the same in
 * light and dark mode and on any accent theme.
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
      <rect width="64" height="64" rx="14" fill={burgundy} />
      <path
        d="M23 10H44C51 10 55 14 55 21V32C55 39 51 43 44 43H23C16 43 12 39 12 32V21C12 14 16 10 23 10Z"
        fill={dustyPink}
      />
      <path
        d="M20 15H40C47 15 51 19 51 26V37C51 44 47 48 40 48H26L12 55 15 45C11 43 9 40 9 35V26C9 19 13 15 20 15Z"
        fill={cream}
      />
      <path
        d="M39.1924 21.8076A13 13 0 1 0 39.1924 40.1924A3 3 0 0 0 34.9497 35.9497A7 7 0 1 1 34.9497 26.0503A3 3 0 0 0 39.1924 21.8076Z"
        fill={burgundy}
      />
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
