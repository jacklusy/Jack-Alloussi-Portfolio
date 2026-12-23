/**
 * Portraits from the 2026 studio session. Imported statically so `next/image`
 * knows their size, serves AVIF/WebP and shows a blur while loading.
 * Alt text lives in the `home.photos` messages.
 */
import portraitStudio from '@/assets/img/me/jack-alloussi-portrait-studio.jpg';
import armsCrossed from '@/assets/img/me/jack-alloussi-arms-crossed.jpg';
import leaningOnChair from '@/assets/img/me/jack-alloussi-leaning-on-chair.jpg';
import graduation from '@/assets/img/me/jack-alloussi-graduation-2026.jpg';
import portraitJacket from '@/assets/img/me/jack-alloussi-portrait-jacket.jpg';

export const photos = { portraitStudio, armsCrossed, leaningOnChair, graduation, portraitJacket };
