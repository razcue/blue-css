// Blue CSS documentation: Docus 5 (Nuxt Content + Nuxt UI), English and Spanish.
// GitHub Pages: `pnpm generate:pages` (static, base /blue-css/).
export default defineNuxtConfig({
  extends: ['docus'],
  modules: ['@nuxtjs/i18n', './modules/blue-css'],
  compatibilityDate: '2026-01-01',
  site: {
    name: 'Blue CSS',
    url: process.env.NUXT_SITE_URL || 'https://razcue.github.io',
  },
  i18n: {
    // hreflang links: origin plus base path.
    baseUrl: (process.env.NUXT_SITE_URL || 'https://razcue.github.io') + (process.env.NUXT_APP_BASE_URL || '/').replace(/\/$/, ''),
    defaultLocale: 'en',
    // The root page picks the language (scripts/site-base.mjs); this would add a cookie.
    detectBrowserLanguage: false,
    locales: [
      { code: 'en', name: 'English' },
      { code: 'es', name: 'Español' },
    ],
  },
  // Nuxt UI's default code colours are as low as 2.2:1 on the light background; these pass 4.5:1.
  content: {
    build: {
      markdown: {
        highlight: {
          theme: { light: 'github-light-high-contrast', default: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
        },
      },
    },
  },
  // No paid AI assistant; the docs stay readable by agents through llms.txt.
  docus: { assistant: { enabled: false } },
  llms: {
    domain: process.env.NUXT_SITE_URL || 'https://razcue.github.io',
    title: 'Blue CSS',
    description: 'Classless, semantic CSS for MVPs: write accessible HTML, ship only the CSS your build output uses. Works alongside Tailwind CSS, shares shadcn tokens, styles reka-ui primitives.',
    // The English pages only: the Spanish ones say the same.
    sections: [
      { title: 'Overview', contentCollection: 'landing_en' },
      { title: 'Documentation', contentCollection: 'docs_en' },
    ],
  },
  robots: { robotsTxt: !process.env.NUXT_APP_BASE_URL || process.env.NUXT_APP_BASE_URL === '/' },
})
