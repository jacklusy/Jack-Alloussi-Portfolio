import { ImageResponse } from 'next/og';
import { MARK_RATIO, MARK_SMALL_PATH, MARK_VIEWBOX } from '@/components/brand/paths';

// A multiple of 48px, as Google Search recommends for favicons.
export const size = { width: 96, height: 96 };
export const contentType = 'image/png';

export default function Icon() {
  const height = 64;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0B0D10',
        borderRadius: 18,
      }}
    >
      <svg width={height * MARK_RATIO} height={height} viewBox={MARK_VIEWBOX}>
        <path d={MARK_SMALL_PATH} fill="#F4F6F8" />
      </svg>
    </div>,
    { ...size },
  );
}
