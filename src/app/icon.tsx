import { ImageResponse } from 'next/og';
import { BRAND } from '@/config/brand';

// CrackChat favicon — the same mark as `BrandMark` in
// `src/components/brand/brand-mark.tsx`: burgundy rounded square,
// cream speech bubble, dusty-pink "C" swirl. Next.js renders this at
// build time and auto-injects <link rel="icon"> into <head>.

export const runtime = 'edge';
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  const { burgundy, cream, dustyPink } = BRAND.colors;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: burgundy,
        borderRadius: 8,
      }}
    >
      <svg width="32" height="32" viewBox="0 0 64 64">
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
    </div>,
    { ...size }
  );
}
