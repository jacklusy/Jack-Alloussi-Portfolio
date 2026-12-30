import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import {
  MARK_PATH,
  MARK_RATIO,
  MARK_VIEWBOX,
  WORDMARK_PATH,
  WORDMARK_RATIO,
  WORDMARK_VIEWBOX,
} from '@/components/brand/paths';
import { localeMeta, type Locale } from '@/i18n/config';

export const ogSize = { width: 1200, height: 630 } as const;

async function arabicFonts() {
  const dir = path.join(process.cwd(), 'node_modules/@fontsource/ibm-plex-sans-arabic/files');
  const [regular, bold] = await Promise.all([
    readFile(path.join(dir, 'ibm-plex-sans-arabic-arabic-400-normal.woff')),
    readFile(path.join(dir, 'ibm-plex-sans-arabic-arabic-700-normal.woff')),
  ]);
  return [
    { name: 'Plex Arabic', data: regular, weight: 400 as const, style: 'normal' as const },
    { name: 'Plex Arabic', data: bold, weight: 700 as const, style: 'normal' as const },
  ];
}

/**
 * The image renderer shapes Arabic letters but has no bidirectional layout, so
 * words would come out left-to-right. Each word is placed right-to-left here.
 */
function RtlLine({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'row-reverse', gap: '0.3em' }}>
      {text.split(' ').map((word, index) => (
        <span key={index}>{word}</span>
      ))}
    </div>
  );
}

/** Shared by the Open Graph and Twitter cards so both read the same in every language. */
export async function renderSocialCard(
  locale: Locale,
  card: 'portfolio' | 'services' = 'portfolio',
) {
  const [tMeta, tServices] = await Promise.all([
    getTranslations({ locale, namespace: 'meta' }),
    getTranslations({ locale, namespace: 'servicesPage' }),
  ]);
  const text =
    card === 'services'
      ? {
          badge: tServices('og.badge'),
          headline: tServices('og.headline'),
          location: tServices('og.location'),
          note: tServices('og.note'),
        }
      : {
          badge: tMeta('og.badge'),
          headline: tMeta('og.headline'),
          location: tMeta('og.location'),
          note: tMeta('og.graduation'),
        };
  const isRtl = localeMeta[locale].dir === 'rtl';
  const fonts = isRtl ? await arabicFonts() : undefined;
  const line = (text: string) => (isRtl ? <RtlLine text={text} /> : text);
  // Read at build time: both image routes are generated statically.
  const portrait = await readFile(
    path.join(process.cwd(), 'src/assets/img/me/jack-alloussi-portrait-studio.jpg'),
  );
  // Arabic title and Latin tech list cannot share a line without bidi support.
  const [role, ...stack] = isRtl ? text.headline.split(' — ') : [text.headline];

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: isRtl ? 'row-reverse' : 'row',
        background: '#000000',
        color: '#F6F1EA',
        direction: isRtl ? 'rtl' : 'ltr',
        fontFamily: isRtl ? 'Plex Arabic' : 'system-ui, sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: 696,
          // Charcoal through wine into the black of the studio portrait.
          background: `linear-gradient(${isRtl ? 270 : 90}deg, #2B262D 0%, #3E0514 68%, #000000 100%)`,
          height: '100%',
          padding: 56,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: isRtl ? 'flex-end' : 'flex-start',
            gap: 28,
          }}
        >
          <svg width={72 * MARK_RATIO} height={72} viewBox={MARK_VIEWBOX}>
            <path d={MARK_PATH} fill="#F6F1EA" />
          </svg>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              color: '#BA9366',
              fontSize: 22,
              letterSpacing: isRtl ? 0 : '0.14em',
              textTransform: isRtl ? 'none' : 'uppercase',
            }}
          >
            {line(text.badge)}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: isRtl ? 'flex-end' : 'stretch',
            gap: 16,
          }}
        >
          {/* Outlined, so the card matches the site without shipping Syne to the renderer. */}
          <svg width={560} height={560 / WORDMARK_RATIO} viewBox={WORDMARK_VIEWBOX}>
            <path d={WORDMARK_PATH} fill="#F6F1EA" />
          </svg>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: isRtl ? 'flex-end' : 'flex-start',
              fontSize: 32,
              color: '#CBBFC0',
              maxWidth: 580,
            }}
          >
            {line(role ?? '')}
            {stack.length > 0 ? <span>{stack.join(' — ')}</span> : null}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: isRtl ? 'flex-end' : 'flex-start',
            gap: 6,
            color: '#CBBFC0',
            fontSize: 22,
          }}
        >
          <span style={{ display: 'flex' }}>{line(text.location)}</span>
          <span style={{ display: 'flex' }}>{line(text.note)}</span>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- satori renders this, not the browser */}
      <img
        src={`data:image/jpeg;base64,${portrait.toString('base64')}`}
        alt=""
        width={504}
        height={630}
      />
    </div>,
    { ...ogSize, ...(fonts ? { fonts } : {}) },
  );
}
