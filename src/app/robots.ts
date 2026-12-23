import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Filtered project lists are duplicates of `/projects`, and `/cdn-cgi/`
      // is Cloudflare's own endpoint; neither should use up crawl budget.
      disallow: ['/*?*tech=', '/*?*category=', '/*?*q=', '/cdn-cgi/'],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
