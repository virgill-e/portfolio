<template>
  <section ref="sectionRef" class="relative w-full px-5 py-28 md:px-10 md:py-40">
    <UiSectionHeader index="01" label="Profile" title="About" meta="Spec sheet" />

    <div class="grid grid-cols-1 gap-14 md:grid-cols-12 md:gap-8">
      <!-- Spec sheet -->
      <!-- Valid <dl>: each row is a <div> holding exactly one dt + dd. The hairlines
           are pseudo-elements (scaled through --rule) so no stray nodes sit in the list. -->
      <dl ref="specEl" class="spec font-mono text-[11px] uppercase tracking-[0.14em] md:col-span-4">
        <div v-for="row in spec" :key="row.label" class="spec-row grid grid-cols-[7rem_1fr] gap-4 py-3">
          <dt class="text-text-muted">{{ row.label }}</dt>
          <dd class="flex items-center gap-2 normal-case tracking-[0.04em] text-text-primary">
            <span v-if="row.live" class="live-dot" aria-hidden="true" />
            {{ row.value }}
          </dd>
        </div>
      </dl>

      <!-- Statement: words light up as the paragraph scrolls through the viewport -->
      <p ref="statementRef" class="statement font-sans md:col-span-7 md:col-start-6">
        <span class="sr-only">{{ statement }}</span>
        <span aria-hidden="true">
          <template v-for="(word, i) in words" :key="i"><span class="word" :class="{ 'font-extrabold': i < leadWords }">{{ word }}</span>{{ ' ' }}</template>
        </span>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'

const spec = [
  { label: 'Role', value: 'Full-stack developer' },
  { label: 'Focus', value: 'Web & mobile applications' },
  { label: 'Based', value: 'Belgium' },
  { label: 'Status', value: 'Open to work', live: true },
  { label: 'Stack', value: 'Nuxt, Vue, Tailwind, Drizzle, Flutter, Swift, Kotlin' },
]

const statement =
  "Hello, I'm Virgile — a full stack developer passionate about creating web and mobile applications. Curious and always seeking new challenges, I enjoy exploring personal projects that allow me to expand my skills and stay up-to-date in an ever-evolving field."
const words = statement.split(' ')
const leadWords = 3

const sectionRef = ref<HTMLElement | null>(null)
const specEl = ref<HTMLElement | null>(null)
const statementRef = ref<HTMLElement | null>(null)
let ctx: gsap.Context | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    gsap.from([...gsap.utils.toArray<HTMLElement>('.spec-row'), specEl.value], {
      '--rule': 0,
      duration: 1.1,
      stagger: 0.08,
      ease: 'expo.inOut',
      scrollTrigger: { trigger: '.spec-row', start: 'top 85%', toggleActions: 'play none none none' },
    })
    gsap.fromTo(
      '.word',
      { opacity: 0.16 },
      {
        opacity: 1,
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: { trigger: statementRef.value, start: 'top 80%', end: 'bottom 45%', scrub: true },
      },
    )
  }, sectionRef.value!)
})

onBeforeUnmount(() => ctx?.revert())
</script>

<style scoped>
.statement {
  font-size: clamp(1.5rem, 2.7vw, 2.75rem);
  line-height: 1.18;
  letter-spacing: -0.02em;
  font-weight: 400;
  text-wrap: pretty;
}

/* Hairline above each row and below the last one, drawn in from the left (GSAP tweens --rule 0 → 1). */
.spec,
.spec-row {
  position: relative;
  --rule: 1;
}
.spec-row::before,
.spec::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--color-border-subtle);
  transform: scaleX(var(--rule));
  transform-origin: left center;
}
.spec-row::before {
  top: 0;
}
.spec::after {
  bottom: 0;
}

</style>
