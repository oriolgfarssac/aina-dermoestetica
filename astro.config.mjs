import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwind from '@tailwindcss/vite';
import { copyFile, access } from 'node:fs/promises';
import { loadEnvFile } from 'node:process';

const mode = process.argv.includes('launch') ? 'launch' : 'production';
for (const file of [`.env.${mode}.local`, `.env.${mode}`, '.env.local', '.env']) {
  if (await access(file).then(() => true, () => false)) loadEnvFile(file);
}
const { SITE_URL } = process.env;
const origin = new URL(SITE_URL || 'https://aina-dermoestetica.example');
if (origin.origin !== origin.href.slice(0, -1) || origin.protocol !== 'https:') {
  throw new Error('SITE_URL must be an HTTPS origin without a path.');
}
if (mode === 'launch' && !SITE_URL) throw new Error('Set SITE_URL to the final HTTPS origin.');

export default defineConfig({
  site: origin.origin,
  output: 'static',
  build: { inlineStylesheets: 'always' },
  trailingSlash: 'always',
  i18n: { defaultLocale: 'ca', locales: ['ca', 'es'], routing: { prefixDefaultLocale: false } },
  vite: { plugins: [tailwind()] },
  integrations: [
    sitemap({ filter: (page) => !/\/404\/?$/.test(page) }),
    {
      name: 'localized-404-fallback',
      hooks: {
        'astro:build:done': ({ dir }) => copyFile(new URL('es/404/index.html', dir), new URL('es/404.html', dir)),
      },
    },
  ],
});
