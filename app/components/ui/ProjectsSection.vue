<template>
  <section ref="sectionRef" class="relative w-full px-5 py-28 md:px-10 md:py-40">
    <UiSectionHeader index="04" label="Selected work" title="Work" :meta="`(${pad(shipped.length)}) projects`" />

    <article
      v-for="(project, i) in projects"
      :key="project.title"
      class="plate grid grid-cols-1 gap-8 py-12 md:grid-cols-12 md:gap-8 md:py-20"
    >
      <div class="plate-rule bp-rule col-span-full -mt-12 mb-4 md:-mt-20 md:mb-8" />

      <!-- Meta -->
      <div
        class="plate-meta flex flex-col gap-6 self-start md:sticky md:top-28 md:col-span-4"
        :class="i % 2 ? 'md:order-2 md:col-start-9' : 'md:col-start-1'"
      >
        <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
          <span class="text-accent-primary">[{{ pad(i + 1) }}]</span>&nbsp; fig. {{ pad(i + 2) }}
        </p>
        <h3 class="plate-title font-sans font-extrabold uppercase" :class="{ 'plate-title--long': longestWord(project.title) > 8 }">{{ project.title }}</h3>
        <p class="max-w-md text-base leading-relaxed text-text-secondary">{{ project.description }}</p>
        <ul v-if="project.tags.length" class="flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.12em]" aria-label="Technologies">
          <li v-for="tag in project.tags" :key="tag" class="border border-border-subtle px-2 py-1 text-text-secondary">{{ tag }}</li>
        </ul>
        <a
          v-if="hasLink(project)"
          :href="project.link"
          target="_blank"
          rel="noopener"
          class="plate-cta self-start font-mono text-[11px] uppercase tracking-[0.14em]"
        >
          <span class="relative z-10">{{ isGithub(project) ? 'Source' : 'Visit' }} — {{ host(project.link) }}</span>
          <svg class="plate-cta-arrow relative z-10" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
            <path d="M2 8 8 2M3 2h5v5" stroke="currentColor" stroke-width="1.25" />
          </svg>
          <span class="sr-only">(opens in a new tab)</span>
        </a>
        <p v-else-if="hasMedia(project)" class="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Not public yet</p>
      </div>

      <!-- Media plate -->
      <figure class="md:col-span-8" :class="i % 2 ? 'md:order-1 md:col-start-1' : 'md:col-start-5'">
        <div
          class="plate-frame relative overflow-hidden border border-border-subtle bg-bg-secondary"
          :class="frameClass(project)"
        >
          <span v-for="c in corners" :key="c" class="plate-crop" :class="`plate-crop--${c}`" aria-hidden="true" />
          <template v-if="hasMedia(project)">
            <video
              v-if="isVideo(project.images[0])"
              :src="project.images[0]"
              autoplay
              loop
              muted
              playsinline
              class="plate-media h-full w-full object-cover"
            />
            <img
              v-else
              :src="project.images[0]"
              :alt="`${project.title} — interface mockup`"
              loading="lazy"
              decoding="async"
              width="1600"
              height="900"
              class="plate-media h-full w-full object-cover"
            />
          </template>
          <div v-else class="plate-hatch flex h-full w-full items-center justify-center font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
            <span>In progress<span class="plate-caret" aria-hidden="true">_</span></span>
          </div>
          <span class="plate-scan" aria-hidden="true" />
        </div>
        <figcaption class="mt-3 flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
          <span>fig. {{ pad(i + 2) }} — {{ project.title }}</span>
          <span>{{ mediaLabel(project) }}</span>
        </figcaption>
      </figure>
    </article>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import mockupvidiledger from '../../assets/images/vidiledger/mockup-vidiledger.webp'
import mockupqairnmobile from '../../assets/images/qairn mobile/mockup.webp'
import PIkemon from '../../assets/images/PIkemon/mockup PIkemon mac+iphone.webp'
import clove from '../../assets/images/clove/mockup Clove.webp'
import toomanycookies from '../../assets/images/toomanycookies/mockup too many cookies.webp'
import tvtime from '../../assets/images/tv-time/mockup.mp4'
import melos from '../../assets/images/melos/mockup-melos.webp'
import shinyDex from '../../assets/images/pokemmo-shiny-dex/mockup-shiny-dex.webp'
import vellyfin from '../../assets/images/vellyfin/mockup-vellyfin.webp'
import book2word from '../../assets/images/book2word/mockup-book2word.webp'

interface Project {
  title: string
  description: string
  images: string[]
  tags: string[]
  link: string
}

const projects: Project[] = [
  {
    title: 'book2word',
    description: 'book2word adapts books for visually impaired readers. It turns a PDF book into a Word document where each page becomes a clean image, with the text printed on it removed, followed by that text. Built for an association that supports visually impaired people, it runs entirely offline from a simple page in the browser.',
    images: [book2word],
    tags: ['Python', 'OpenCV', 'EasyOCR'],
    link: 'https://github.com/virgill-e/book2word',
  },
  {
    title: 'Vellyfin',
    description: 'Vellyfin is a desktop Jellyfin client for macOS and Windows. It browses movies and series from your own server, downloads them for offline viewing and keeps watch progress in sync. New versions install themselves when the app opens.',
    images: [vellyfin],
    tags: ['Tauri', 'Nuxt 4', 'Rust'],
    link: 'https://github.com/virgill-e/Vellyfin',
  },
  {
    title: 'Melos',
    description: 'Melos is a living-room blind test built on your own Spotify music. A computer plays the tracks through the Spotify Web Playback SDK while players join by scanning a QR code and use their phones as buzzers over the local Wi-Fi, with real-time scoring and forgiving answer matching.',
    images: [melos],
    tags: ['Nuxt 4', 'Spotify API', 'WebSocket'],
    link: 'https://github.com/virgill-e/melos',
  },
  {
    title: 'TV-time',
    description: 'TV-time is a web application for tracking and managing your favorite TV shows. It allows users to keep track of the shows they are watching, the episodes they have seen, and the shows they want to watch in the future.',
    images: [tvtime],
    tags: ['Nuxt 4', 'Tailwind', 'Drizzle ORM'],
    link: 'https://tv.virgill-e.com/',
  },
  {
    title: 'Vidi Ledger',
    description: 'Vidi Ledger is a full-stack web application for personal financial management, allowing users to track their expenses, and investments through a web interface.',
    images: [mockupvidiledger],
    tags: ['Nuxt 4', 'Tailwind', 'Drizzle ORM'],
    link: 'https://vidi-ledger.virgill-e.com/',
  },
  {
    title: 'Clove',
    description: 'Clove is an intuitive culinary organizer and meal-planning web application. It empowers users to seamlessly archive their favorite recipes, structure weekly menus, and automatically generate smart, consolidated grocery lists. Cook & Love.',
    images: [clove],
    tags: ['Nuxt 4', 'Tailwind', 'Drizzle ORM'],
    link: 'https://github.com/virgill-e/Clove',
  },
  {
    title: 'Qairn',
    description: 'Qairn is a modern Flutter-based mobile application designed to create, manage, and share digital business cards through QR codes in VCF (vCard) format. With an intuitive interface and powerful customization options, Qairn streamlines professional networking in the digital age.',
    images: [mockupqairnmobile],
    tags: ['Flutter', 'Swift', 'Kotlin'],
    link: 'https://qairn.app/',
  },
  {
    title: 'Too many cookies 🍪',
    description: 'Too Many Cookies is a lightweight Chrome browser extension designed to help users quickly clean up cookies and cache for the currently active website.',
    images: [toomanycookies],
    tags: ['html', 'css', 'javascript'],
    link: 'https://github.com/virgill-e/too_many_cookies',
  },
  {
    title: 'PokeMMO Shiny Dex',
    description: 'PokeMMO Shiny Dex helps PokeMMO players plan their shiny hunts. It lists every horde and wild encounter grouped by zone, with per-season and time-of-day rates, and filters by horde size, region, type, EV yield and location. Favorites, shareable filter URLs and a French/English interface included.',
    images: [shinyDex],
    tags: ['Nuxt 4', 'Tailwind', 'Python'],
    link: 'https://pokemmo.virgill-e.com/',
  },
  {
    title: 'PIkémon',
    description: 'Pokémon Red on a Game Boy emulator (serverboy) using the decimal digits of π as a deterministic input stream.',
    images: [PIkemon],
    tags: ['tailwind', 'Serverboy', 'ROM'],
    link: '#',
  },
  {
    title: 'More soon',
    description: "I'm currently working on new projects. More projects are coming very soon.",
    images: [],
    tags: [],
    link: '#',
  },
]

const corners = ['tl', 'tr', 'bl', 'br']
const pad = (n: number) => String(n).padStart(2, '0')
const isVideo = (src?: string) => !!src && /\.(mp4|webm|ogg)$/i.test(src.split(/[?#]/)[0] ?? '')
const hasMedia = (p: Project) => p.images.length > 0
const hasLink = (p: Project) => !!p.link && p.link !== '#'
const host = (url: string) => new URL(url).host.replace(/^www\./, '')
// Length of the longest unbreakable word: a title like "book2word" cannot wrap, so it is sized to fit its column.
const longestWord = (title: string) => Math.max(...title.split(/\s+/).map(w => w.length))
const isGithub = (p: Project) => host(p.link) === 'github.com'
const shipped = projects.filter(hasMedia)
const frameClass = (p: Project) =>
  hasMedia(p) && isVideo(p.images[0]) ? 'mx-auto aspect-[9/16] max-w-[300px] md:max-w-[360px]' : 'aspect-video'
const mediaLabel = (p: Project) => {
  if (!hasMedia(p)) return 'Pending'
  return isVideo(p.images[0]) ? 'MP4 · loop' : 'Still'
}

const sectionRef = ref<HTMLElement | null>(null)
let ctx: gsap.Context | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('.plate').forEach((plate) => {
      const frame = plate.querySelector<HTMLElement>('.plate-frame')!
      const scan = plate.querySelector<HTMLElement>('.plate-scan')!
      const media = plate.querySelector<HTMLElement>('.plate-media')

      // Scan reveal: the frame is uncovered top→bottom behind an accent scan line.
      const tl = gsap.timeline({ scrollTrigger: { trigger: plate, start: 'top 75%', toggleActions: 'play none none none' } })
      tl.from(plate.querySelector('.plate-rule'), { scaleX: 0, duration: 1.1, ease: 'expo.inOut' }, 0)
        .from(plate.querySelector('.plate-meta')!.children, { y: 24, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out' }, 0.2)
        .fromTo(frame, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power3.inOut' }, 0.25)
        .fromTo(scan, { top: '0%', opacity: 1 }, { top: '100%', duration: 1.3, ease: 'power3.inOut' }, 0.25)
        .to(scan, { opacity: 0, duration: 0.3 }, 1.5)

      // Slow dolly inside the frame (images only: a moving video would expose the frame edge).
      if (media && media.tagName === 'IMG') {
        gsap.fromTo(media, { scale: 1.12, yPercent: -4 }, {
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      }
    })
  }, sectionRef.value!)
})

onBeforeUnmount(() => ctx?.revert())
</script>

<style scoped>
.plate-meta {
  container-type: inline-size;
}

.plate-title {
  font-size: clamp(2.5rem, 5vw, 5rem);
  line-height: 0.88;
  letter-spacing: -0.045em;
  text-wrap: balance;
}

/* A single long word (≈ 6.6em wide for 9 letters) would overflow the column: scale it to fit. */
.plate-title--long {
  font-size: min(clamp(2.5rem, 5vw, 5rem), 14.5cqi);
}

.plate-crop {
  position: absolute;
  z-index: 2;
  width: 12px;
  height: 12px;
  border-color: var(--color-text-primary);
  pointer-events: none;
}
.plate-crop--tl { top: 8px; left: 8px; border-top: 1px solid; border-left: 1px solid; }
.plate-crop--tr { top: 8px; right: 8px; border-top: 1px solid; border-right: 1px solid; }
.plate-crop--bl { bottom: 8px; left: 8px; border-bottom: 1px solid; border-left: 1px solid; }
.plate-crop--br { bottom: 8px; right: 8px; border-bottom: 1px solid; border-right: 1px solid; }

.plate-scan {
  position: absolute;
  z-index: 3;
  left: 0;
  right: 0;
  top: 100%;
  height: 1px;
  background: var(--color-accent-primary);
  box-shadow: 0 0 12px var(--color-accent-primary);
  opacity: 0;
  pointer-events: none;
}

.plate-hatch {
  background-image: repeating-linear-gradient(-45deg, var(--color-border-subtle) 0 1px, transparent 1px 10px);
}
.plate-caret {
  animation: plate-blink 1s steps(1) infinite;
}
@keyframes plate-blink {
  50% { opacity: 0; }
}

.plate-cta {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem 0.9rem;
  border: 1px solid var(--color-text-primary);
  overflow: hidden;
  transition: color 0.4s cubic-bezier(0.7, 0, 0.2, 1), border-color 0.4s ease;
}
.plate-cta::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--color-accent-primary);
  transform: scaleX(0);
  transform-origin: right center;
  transition: transform 0.5s cubic-bezier(0.7, 0, 0.2, 1);
}
.plate-cta:hover,
.plate-cta:focus-visible {
  color: var(--color-bg-primary);
  border-color: var(--color-accent-primary);
}
.plate-cta:hover::before,
.plate-cta:focus-visible::before {
  transform: scaleX(1);
  transform-origin: left center;
}
.plate-cta-arrow {
  transition: transform 0.5s cubic-bezier(0.7, 0, 0.2, 1);
}
.plate-cta:hover .plate-cta-arrow {
  transform: translate(2px, -2px);
}
</style>
