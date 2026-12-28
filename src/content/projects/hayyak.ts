import type { ProjectStructure } from '@/content/schemas';

import cover from '@/assets/img/projects/hayyak/cover.jpg';

export const hayyak = {
  slug: 'hayyak',
  year: 2026,
  status: 'shipped',
  technologies: [
    'TypeScript',
    'Next.js 15',
    'React 19',
    'NestJS',
    'PostgreSQL',
    'Prisma',
    'Zod',
    'Tailwind CSS',
  ],
  categories: ['Full-stack', 'Frontend', 'Backend'],
  cover: {
    hue: 310,
    pattern: 'grid',
  },
  links: {
    live: 'https://hayyak.siqva.com',
    caseStudy: '/projects/hayyak',
  },
  featured: true,
  kind: 'personal',
  confidential: false,
  sortWeight: 88,
  diagramId: 'hayyak-architecture',
  thumbnail: {
    image: cover,
  },
} satisfies ProjectStructure;
