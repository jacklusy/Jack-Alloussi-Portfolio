/**
 * The shape of the FAQ assistant: which questions exist, how they are grouped,
 * what follows each answer and where it links. The words live in
 * `src/i18n/content/<locale>/chat.json`. No AI and no network calls.
 */
export const QUESTION_IDS = [
  'who', 'background', 'approach',
  'experience', 'projectTypes', 'technologies',
  'stack', 'fullstack', 'cloud',
  'interesting', 'best', 'github',
  'jobs', 'relocation', 'freelance', 'contact',
] as const;
export type QuestionId = (typeof QUESTION_IDS)[number];

export const TOPICS = [
  { id: 'about', questions: ['who', 'background', 'approach'] },
  { id: 'experience', questions: ['experience', 'projectTypes', 'technologies'] },
  { id: 'skills', questions: ['stack', 'fullstack', 'cloud'] },
  { id: 'projects', questions: ['interesting', 'best', 'github'] },
  { id: 'together', questions: ['jobs', 'relocation', 'freelance', 'contact'] },
] as const satisfies readonly { id: string; questions: readonly QuestionId[] }[];
export type TopicId = (typeof TOPICS)[number]['id'];

/** Offered before anything has been asked. */
export const STARTERS: readonly QuestionId[] = ['who', 'best', 'stack', 'jobs'];

export type ChatLink =
  | { kind: 'page'; label: 'about' | 'experience' | 'projects' | 'contact' | 'stockwell' | 'pdfNexus'; href: string }
  | { kind: 'github' | 'linkedin' | 'email' | 'cv' };

const page = (label: Extract<ChatLink, { kind: 'page' }>['label'], href: string): ChatLink => ({
  kind: 'page',
  label,
  href,
});

export const ANSWERS: Record<QuestionId, { next: readonly QuestionId[]; links?: readonly ChatLink[] }> = {
  who: { next: ['background', 'best', 'contact'], links: [page('about', '/about')] },
  background: { next: ['experience', 'technologies', 'approach'], links: [page('experience', '/experience'), { kind: 'cv' }] },
  approach: { next: ['best', 'stack', 'contact'], links: [page('stockwell', '/projects/stockwell')] },
  experience: { next: ['projectTypes', 'technologies', 'jobs'], links: [page('experience', '/experience'), { kind: 'linkedin' }] },
  projectTypes: { next: ['interesting', 'technologies', 'freelance'], links: [page('projects', '/projects')] },
  technologies: { next: ['stack', 'cloud', 'best'], links: [page('projects', '/projects')] },
  stack: { next: ['fullstack', 'best', 'cloud'], links: [page('stockwell', '/projects/stockwell')] },
  fullstack: { next: ['interesting', 'cloud', 'jobs'], links: [page('projects', '/projects')] },
  cloud: { next: ['best', 'stack', 'contact'], links: [page('stockwell', '/projects/stockwell')] },
  interesting: { next: ['best', 'github', 'contact'], links: [page('projects', '/projects')] },
  best: { next: ['github', 'approach', 'jobs'], links: [page('stockwell', '/projects/stockwell')] },
  github: { next: ['best', 'interesting', 'contact'], links: [{ kind: 'github' }, page('pdfNexus', '/projects/pdf-nexus')] },
  jobs: { next: ['relocation', 'experience', 'contact'], links: [{ kind: 'cv' }, page('contact', '/contact')] },
  relocation: { next: ['experience', 'jobs', 'contact'], links: [page('contact', '/contact')] },
  freelance: { next: ['projectTypes', 'best', 'contact'], links: [page('contact', '/contact')] },
  contact: { next: ['jobs', 'best', 'who'], links: [page('contact', '/contact'), { kind: 'email' }, { kind: 'linkedin' }] },
};
