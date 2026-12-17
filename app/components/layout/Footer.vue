<template>
  <footer ref="root" class="relative w-full px-5 pb-8 pt-28 md:px-10 md:pt-40">
    <div class="flex items-baseline justify-between pb-3 font-mono text-[11px] uppercase tracking-[0.14em]">
      <p><span class="text-accent-primary">[05]</span> Contact</p>
      <p class="flex items-center gap-2 text-text-muted"><span class="live-dot" aria-hidden="true" /> Open to work</p>
    </div>
    <div ref="ruleEl" class="bp-rule" />

    <h2 ref="statementEl" class="statement mt-8 font-sans font-extrabold uppercase md:mt-12">
      <span class="block overflow-hidden pt-[0.04em]"><span class="st-line block whitespace-nowrap">Let's build</span></span>
      <span class="block overflow-hidden pt-[0.04em]"><span class="st-line block whitespace-nowrap text-accent-primary">something</span></span>
    </h2>

    <div class="mt-14 grid grid-cols-1 gap-12 md:mt-20 md:grid-cols-12 md:gap-8">
      <div class="md:col-span-7">
        <p class="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Write to</p>
        <a :href="`mailto:${email}`" class="bp-link email font-sans font-semibold">{{ email }}</a>
      </div>

      <div class="md:col-span-4 md:col-start-9">
        <p class="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Elsewhere</p>
        <ul class="font-mono text-[11px] uppercase tracking-[0.14em]">
          <li v-for="s in socials" :key="s.label" class="border-t border-border-subtle last:border-b">
            <a :href="s.href" target="_blank" rel="noopener" class="social flex items-center justify-between py-3">
              <span><span class="inline-block w-[1.5em] text-text-muted" aria-hidden="true">{{ s.code }}</span>&nbsp; {{ s.label }}</span>
              <svg class="social-arrow" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <path d="M2 8 8 2M3 2h5v5" stroke="currentColor" stroke-width="1.25" />
              </svg>
              <span class="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div class="bp-rule mt-20 md:mt-28" />
    <div class="flex flex-col gap-3 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted md:flex-row md:items-center md:justify-between">
      <p>© 2026 Virgile Bigaré</p>
      <p>Built with Nuxt, GSAP &amp; a hand-written WebGL shader</p>
      <a href="#hero" class="bp-link self-start text-text-primary md:self-auto">Back to top ↑</a>
    </div>
    <p class="mt-6 max-w-3xl font-mono text-[10px] leading-relaxed tracking-[0.06em] text-text-muted">
      Background relief: Liège, BE — produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH
      2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved.
    </p>
  </footer>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'

const email = 'virgile.bigare@gmail.com'
const socials = [
  { code: 'GH', label: 'GitHub', href: 'https://github.com/virgill-e' },
  { code: 'IN', label: 'LinkedIn', href: 'https://www.linkedin.com/in/virgile-bigar%C3%A9/' },
  { code: 'X', label: 'X', href: 'https://x.com/virgill_e' },
  { code: 'IG', label: 'Instagram', href: 'https://www.instagram.com/virgill_e/' },
]

const root = ref<HTMLElement | null>(null)
const ruleEl = ref<HTMLElement | null>(null)
const statementEl = ref<HTMLElement | null>(null)
let ctx: gsap.Context | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.value, start: 'top 75%', toggleActions: 'play none none none' }, defaults: { ease: 'expo.out' } })
    tl.from(ruleEl.value, { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, 0)
      .from('.st-line', { yPercent: 120, duration: 1.2, stagger: 0.1 }, 0.2)
      .fromTo(statementEl.value, { '--wdth': 62 }, { '--wdth': 125, duration: 2, ease: 'expo.inOut' }, 0.2)
  }, root.value!)
})

onBeforeUnmount(() => ctx?.revert())
</script>

<style scoped>
/* "SOMETHING" at wdth 125 ≈ 7.7em wide (the widest line): sized to span the content width. */
.statement {
  --wdth: 125;
  font-variation-settings: 'wdth' var(--wdth);
  font-size: calc((100vw - 2.5rem) / 7.8);
  line-height: 0.82;
  letter-spacing: -0.045em;
}
@media (min-width: 768px) {
  .statement {
    font-size: calc((100vw - 5rem) / 7.8);
  }
}

.email {
  font-size: clamp(1.5rem, 4.2vw, 3.75rem);
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
}

.social {
  transition: color 0.3s ease, padding 0.4s cubic-bezier(0.7, 0, 0.2, 1);
}
.social:hover,
.social:focus-visible {
  color: var(--color-accent-primary);
  padding-left: 0.5rem;
}
.social-arrow {
  transition: transform 0.4s cubic-bezier(0.7, 0, 0.2, 1);
}
.social:hover .social-arrow {
  transform: translate(2px, -2px);
}
</style>
