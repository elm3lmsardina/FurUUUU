// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Production URL: used for canonical links, hreflang, Open Graph and the sitemap.
// Set SITE_URL in the build environment if the domain differs.
const SITE_URL = process.env.SITE_URL ?? 'https://furu.eg';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'ar',
    locales: ['ar', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'ar',
        locales: { ar: 'ar-EG', en: 'en' },
      },
    }),
  ],
});
