<template>
  <section ref="sectionRef" class="relative w-full px-5 py-28 md:px-10 md:py-40">
    <UiSectionHeader index="01" label="Profile" title="About" meta="Spec sheet" />

    <div class="grid grid-cols-1 gap-14 md:grid-cols-12 md:gap-8">
      <!-- Spec sheet -->
      <dl class="font-mono text-[11px] uppercase tracking-[0.14em] md:col-span-4">
        <div v-for="row in spec" :key="row.label" class="spec-row">
          <div class="spec-rule bp-rule" />
          <div class="grid grid-cols-[7rem_1fr] gap-4 py-3">
            <dt class="text-text-muted">{{ row.label }}</dt>
            <dd class="flex items-center gap-2 normal-case tracking-[0.04em] text-text-primary">
              <span v-if="row.live" class="live-dot" aria-hidden="true" />
              {{ row.value }}
            </dd>
          </div>
        </div>
        <div class="spec-rule bp-rule" />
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
const statementRef = ref<HTMLElement | null>(null)
let ctx: gsap.Context | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    gsap.from('.spec-rule', {
      scaleX: 0,
      duration: 1.1,
      stagger: 0.08,
      ease: 'expo.inOut',
      scrollTrigger: { trigger: '.spec-row', start: 'top 85%', once: true },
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

</style>
