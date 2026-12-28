import type { ProjectStructure } from '@/content/schemas';

import cover from '@/assets/img/projects/raddad/cover.jpg';

export const raddad = {
  slug: 'raddad',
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
    'pgvector',
    'Redis',
    'BullMQ',
  ],
  categories: ['Full-stack', 'Frontend', 'Backend'],
  cover: {
    hue: 140,
    pattern: 'nodes',
  },
  links: {
    live: 'https://isnad.siqva.com',
    caseStudy: '/projects/raddad',
  },
  featured: true,
  kind: 'personal',
  confidential: false,
  sortWeight: 86,
  diagramId: 'raddad-architecture',
  thumbnail: {
    image: cover,
  },
} satisfies ProjectStructure;
