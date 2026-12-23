import { renderSocialCard, ogSize } from '@/lib/og';
import { isLocale, locales } from '@/i18n/config';
import { notFound } from 'next/navigation';

// The card shows the owner's name and a localised headline; the name is the
// same in every language.
export const alt = 'Jack Alloussi';
export const size = ogSize;
export const contentType = 'image/png';

// Rendered once at build time: the Arabic card reads its font from
// `node_modules`, which is not shipped with the serverless function.
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return renderSocialCard(locale);
}
