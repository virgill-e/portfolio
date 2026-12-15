import tailwindcss from "@tailwindcss/vite";
import { ViteMinifyPlugin } from 'vite-plugin-minify';

const SITE_URL = 'https://virgill-e.com'
const SITE_TITLE = 'Virgile Bigaré — Full-Stack Developer in Belgium'
const SITE_DESCRIPTION =
  'Portfolio of Virgile Bigaré, full-stack developer in Belgium: web and mobile apps built with Nuxt, Vue and Flutter, crafted down to the interface and motion.'
// Runs in <head> before first paint: the visitor's last explicit choice (localStorage) wins,
// otherwise the OS/browser setting. Sets an explicit class so CSS, the shader and the Game of
// Life (which observe <html class>) all agree from the first frame. Keep in sync with ThemeToggle.vue.
const THEME_INIT = `(function(){try{var e=document.documentElement,s=localStorage.getItem('theme'),d=s==='dark'||(s!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches),t=d?'dark':'light';e.classList.remove('dark','light');e.classList.add(t);e.setAttribute('data-theme',t);e.style.colorScheme=t}catch(_){}})()`
const OG_IMAGE_ALT = 'Virgile Bigaré, full-stack developer — contour map of Liège, Belgium'


export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },

  // Server-rendered so crawlers and link previews (LinkedIn, X, Slack…) get the
  // full page text in the HTML. Canvas, WebGL and GSAP code only runs in onMounted.
  // The render is cached for 10 minutes (stale-while-revalidate); it stays a live
  // render rather than a build-time prerender so server middleware (visit log)
  // still runs on "/" and the Experience calendar's "today" stays current.
  ssr: true,
  routeRules: {
    '/': { swr: 600 },
  },

  // Renvoie un vrai 404 (au lieu du shell SPA en 200) pour les URLs qui ne correspondent à aucune page
  experimental: {
    early404: true,
  },

  // Self-hosted fonts (Fontsource): no render-blocking request to Google Fonts.
  css: [
    '@fontsource-variable/archivo/wdth.css',
    '@fontsource/jetbrains-mono/latin-400.css',
    '@fontsource/jetbrains-mono/latin-500.css',
    '~/assets/css/main.css',
  ],

  app: {
    head: {
      title: SITE_TITLE,
      htmlAttrs: {
        lang: 'en'
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: SITE_DESCRIPTION },
        { name: 'author', content: 'Virgile Bigaré' },
        { name: 'theme-color', content: '#ecebe6', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0c0d0f', media: '(prefers-color-scheme: dark)' },

        // Open Graph (LinkedIn, Facebook, Slack…)
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: SITE_TITLE },
        { property: 'og:description', content: SITE_DESCRIPTION },
        { property: 'og:url', content: `${SITE_URL}/` },
        { property: 'og:locale', content: 'en_US' },
        { property: 'og:site_name', content: 'Virgile Bigaré — Portfolio' },
        { property: 'og:image', content: `${SITE_URL}/og-image.png` },
        { property: 'og:image:type', content: 'image/png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: OG_IMAGE_ALT },

        // Twitter / X card
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: '@virgill_e' },
        { name: 'twitter:title', content: SITE_TITLE },
        { name: 'twitter:description', content: SITE_DESCRIPTION },
        { name: 'twitter:image', content: `${SITE_URL}/og-image.png` },
        { name: 'twitter:image:alt', content: OG_IMAGE_ALT },
      ],
      link: [
        { rel: 'canonical', href: `${SITE_URL}/` },
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      script: [
        { key: 'theme-init', innerHTML: THEME_INIT, tagPosition: 'head' },
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebSite',
                '@id': `${SITE_URL}/#website`,
                url: `${SITE_URL}/`,
                name: 'Virgile Bigaré — Portfolio',
                inLanguage: 'en',
                publisher: { '@id': `${SITE_URL}/#person` },
              },
              {
                '@type': 'Person',
                '@id': `${SITE_URL}/#person`,
                name: 'Virgile Bigaré',
                url: `${SITE_URL}/`,
                jobTitle: 'Full-Stack Developer',
                email: 'mailto:virgile.bigare@gmail.com',
                address: { '@type': 'PostalAddress', addressCountry: 'BE' },
                worksFor: { '@type': 'Organization', name: 'Noshaq' },
                alumniOf: { '@type': 'CollegeOrUniversity', name: 'HELMo' },
                sameAs: [
                  'https://github.com/virgill-e',
                  'https://www.linkedin.com/in/virgile-bigar%C3%A9',
                  'https://x.com/virgill_e',
                  'https://www.instagram.com/virgill_e'
                ],
                knowsAbout: ['Web development', 'Mobile development', 'Vue.js', 'Nuxt', 'Tailwind CSS', 'Drizzle ORM', 'Flutter', 'Swift', 'Kotlin'],
              },
            ],
          })
        }
      ]
    }
  },

  vite: {
    plugins: [
      tailwindcss(),
      ViteMinifyPlugin({
        collapseWhitespace: true,
        removeComments: true,
        removeRedundantAttributes: true,
        removeEmptyAttributes: true,
        minifyCSS: true,
        minifyJS: true,
      }),
    ],
    build: {
      cssMinify: 'lightningcss', // Plus rapide que esbuild pour le CSS
      minify: 'esbuild', // Déjà par défaut, mais explicite
    },
  },

  nitro: {
    preset: 'node-server', // Pour le déploiement serveur
    port: process.env.PORT ? parseInt(process.env.PORT) : 3001,
    host: process.env.HOST || '0.0.0.0',
    // Configuration pour servir les assets statiques en mode SPA
    serveStatic: true,
  },

  // Configuration pour la production
  runtimeConfig: {
    public: {
      baseURL: process.env.BASE_URL || ''
    }
  },

  modules: ['@nuxt/image']
});