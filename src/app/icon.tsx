import { ImageResponse } from 'next/og';
import { BRAND } from '@/config/brand';

// CrackChat favicon — the same mark as `BrandMark` in
// `src/components/brand/brand-mark.tsx`: burgundy rounded square,
// two overlapping chat bubbles with a burgundy C. Next.js renders this at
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
    </div>,
    { ...size }
  );
}
