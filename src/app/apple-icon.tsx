import { ImageResponse } from 'next/og';
import { MARK_PATH, MARK_RATIO, MARK_VIEWBOX } from '@/components/brand/paths';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  const height = 100;
  return new ImageResponse(
    // Full bleed: iOS applies its own corner mask.
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0B0D10',
      }}
    >
      <svg width={height * MARK_RATIO} height={height} viewBox={MARK_VIEWBOX}>
        <path d={MARK_PATH} fill="#F4F6F8" />
      </svg>
    </div>,
    { ...size },
  );
}
