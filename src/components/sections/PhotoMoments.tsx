import Image, { type StaticImageData } from 'next/image';
import { getTranslations } from 'next-intl/server';
import orangeTeam from '@/assets/img/portfolio-professional/orange-academy/orange-academy-team.jpg';
import orange1 from '@/assets/img/portfolio-professional/orange-academy/orange-academy-cohort.jpg';
import orange2 from '@/assets/img/portfolio-professional/orange-academy/orange-academy-moment.jpg';
import orange3 from '@/assets/img/portfolio-professional/orange-academy/orange-academy-workshop.jpg';

/** Same order as `aboutPage.moments.alts`. */
const SHOTS: StaticImageData[] = [orangeTeam, orange1, orange2, orange3];

export async function PhotoMoments() {
  const t = await getTranslations('aboutPage');
  const alts = t.raw('moments.alts') as string[];

  return (
    <div className="mt-10">
      <p className="mb-5 max-w-[var(--prose-max)] text-[var(--color-text-muted)]">{t('moments.intro')}</p>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {SHOTS.map((src, index) => (
          <li
            key={src.src}
            className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)]"
          >
            <Image
              src={src}
              alt={alts[index] ?? ''}
              fill
              sizes="(max-width: 768px) 50vw, 280px"
              className="object-cover"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
