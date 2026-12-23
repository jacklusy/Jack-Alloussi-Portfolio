import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { ProjectsPreviewSection } from '@/components/sections/ProjectsPreviewSection';
import { ExperiencePreviewSection } from '@/components/sections/ExperiencePreviewSection';
import { EducationSection } from '@/components/sections/EducationSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { SectionRail } from '@/components/motion/SectionRail';
import { TechRibbon } from '@/components/motion/TechRibbon';
import { getTopTechnologies } from '@/content';
import { routing } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '',
    title: t('siteTitle'),
    description: t('siteDescription'),
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <>
      <SectionRail />
      <HeroSection locale={locale} />
      <AboutSection locale={locale} />
      <TechRibbon items={getTopTechnologies(8)} />
      <SkillsSection locale={locale} />
      <ProjectsPreviewSection locale={locale} />
      <ExperiencePreviewSection locale={locale} />
      <EducationSection locale={locale} />
      <ContactSection locale={locale} />
    </>
  );
}
