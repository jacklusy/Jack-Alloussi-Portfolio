import type { ProjectStructure } from '@/content/schemas';

import cover from '@/assets/img/projects/rawaq/cover.jpg';

export const rawaq = {
  slug: 'rawaq',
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
    hue: 172,
    pattern: 'planes',
  },
  links: {
    live: 'https://rawaq.siqva.com',
    caseStudy: '/projects/rawaq',
  },
  featured: true,
  kind: 'personal',
  confidential: false,
  sortWeight: 87,
  diagramId: 'rawaq-architecture',
  thumbnail: {
    image: cover,
  },
} satisfies ProjectStructure;
