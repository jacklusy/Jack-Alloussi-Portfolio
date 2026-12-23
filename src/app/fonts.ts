import localFont from 'next/font/local';

/*
 * Self-hosted so a build never depends on reaching Google Fonts. The files are
 * the subsets the site uses; see src/assets/fonts/README.md.
 *
 * `next/font` reads these calls statically, so the ranges are written out.
 */

export const syne = localFont({
  src: '../assets/fonts/syne-latin.woff2',
  weight: '600 800',
  variable: '--font-syne',
  display: 'swap',
});

export const plexSans = localFont({
  src: '../assets/fonts/plex-sans-latin.woff2',
  weight: '400 500',
  variable: '--font-plex-sans',
  display: 'swap',
});

export const plexMono = localFont({
  src: [
    { path: '../assets/fonts/plex-mono-latin-400.woff2', weight: '400' },
    { path: '../assets/fonts/plex-mono-latin-500.woff2', weight: '500' },
  ],
  variable: '--font-plex-mono',
  display: 'swap',
});

// Syne and IBM Plex have no Arabic glyphs. On Arabic pages every font variable
// resolves to these two families (see globals.css). They are only referenced
// there, and `preload: false` keeps other visitors from downloading them.
export const plexArabic = localFont({
  src: [
    { path: '../assets/fonts/plex-arabic-arabic-400.woff2', weight: '400' },
    { path: '../assets/fonts/plex-arabic-arabic-500.woff2', weight: '500' },
    { path: '../assets/fonts/plex-arabic-arabic-600.woff2', weight: '600' },
    { path: '../assets/fonts/plex-arabic-arabic-700.woff2', weight: '700' },
  ],
  variable: '--font-plex-arabic',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0600-06FF, U+0750-077F, U+0870-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FEFC',
    },
  ],
});

export const plexArabicLatin = localFont({
  src: [
    { path: '../assets/fonts/plex-arabic-latin-400.woff2', weight: '400' },
    { path: '../assets/fonts/plex-arabic-latin-500.woff2', weight: '500' },
    { path: '../assets/fonts/plex-arabic-latin-600.woff2', weight: '600' },
    { path: '../assets/fonts/plex-arabic-latin-700.woff2', weight: '700' },
  ],
  variable: '--font-plex-arabic-latin',
  display: 'swap',
  preload: false,
});
