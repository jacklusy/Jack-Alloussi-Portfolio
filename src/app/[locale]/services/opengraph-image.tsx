import { notFound } from 'next/navigation';
import { isLocale, locales } from '@/i18n/config';
import { ogSize, renderSocialCard } from '@/lib/og';

export const alt = 'Jack Alloussi';
export const size = ogSize;
export const contentType = 'image/png';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function ServicesSocialImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return renderSocialCard(locale, 'services');
}
