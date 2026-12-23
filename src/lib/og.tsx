import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import { siteConfig } from '@/config/site';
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
export async function renderSocialCard(locale: Locale) {
  const t = await getTranslations({ locale, namespace: 'meta' });
  const isRtl = localeMeta[locale].dir === 'rtl';
  const fonts = isRtl ? await arabicFonts() : undefined;
  const line = (text: string) => (isRtl ? <RtlLine text={text} /> : text);
  // Arabic title and Latin tech list cannot share a line without bidi support.
  const [role, ...stack] = isRtl ? t('og.headline').split(' — ') : [t('og.headline')];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#0B0D10',
          color: '#F4F6F8',
          padding: 64,
          direction: isRtl ? 'rtl' : 'ltr',
          fontFamily: isRtl ? 'Plex Arabic' : 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            color: '#3D82E6',
            fontSize: 22,
            letterSpacing: isRtl ? 0 : '0.14em',
            textTransform: isRtl ? 'none' : 'uppercase',
          }}
        >
          {line(t('og.badge'))}
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: isRtl ? 'flex-end' : 'stretch',
            gap: 16,
          }}
        >
          <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.05 }}>
            {siteConfig.name}
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: isRtl ? 'flex-end' : 'flex-start',
              fontSize: 32,
              color: '#9AA3AF',
              maxWidth: 900,
            }}
          >
            {line(role ?? '')}
            {stack.length > 0 ? <span>{stack.join(' — ')}</span> : null}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: isRtl ? 'row-reverse' : 'row',
            justifyContent: 'space-between',
            color: '#7B8494',
            fontSize: 22,
          }}
        >
          <span style={{ display: 'flex' }}>{line(t('og.location'))}</span>
          <span style={{ display: 'flex' }}>{line(t('og.graduation'))}</span>
        </div>
      </div>
    ),
    { ...ogSize, ...(fonts ? { fonts } : {}) },
  );
}
