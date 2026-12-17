<template>
  <section ref="sectionRef" class="relative w-full px-5 py-28 md:px-10 md:py-40">
    <UiSectionHeader index="03" label="Professional" title="Experience" :meta="`${items.length} entries`" />

    <UiExperienceCalendar :periods="periods" />

    <ol>
      <li v-for="(item, i) in items" :key="item.role" class="ledger-row">
        <div class="ledger-rule bp-rule" />
        <div class="ledger-body grid grid-cols-1 items-start gap-4 py-7 md:grid-cols-12 md:gap-8 md:py-10">
          <p class="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted md:col-span-2 md:pt-3">
            <span class="text-accent-primary">{{ String(i + 1).padStart(2, '0') }}</span>&nbsp;
            <span v-if="item.current" class="live-dot" aria-hidden="true" />
            {{ item.date }}
          </p>
          <div class="flex items-start gap-5 md:col-span-6">
            <img
              :src="item.image"
              :alt="`${item.company} logo`"
              loading="lazy"
              decoding="async"
              width="48"
              height="48"
              class="exp-logo mt-1 h-10 w-10 shrink-0 object-contain md:h-12 md:w-12"
            />
            <h3 class="ledger-title font-sans font-extrabold uppercase">
              {{ item.company }}
              <span class="mt-2 block font-mono text-[11px] font-normal tracking-[0.14em] text-text-secondary">— {{ item.role }}</span>
            </h3>
          </div>
          <p class="text-base text-text-secondary md:col-span-4 md:pt-3 md:text-right md:text-lg">{{ item.description }}</p>
        </div>
      </li>
    </ol>
    <div class="ledger-rule bp-rule" />
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import noshaqLogo from '@/assets/images/Noshaq.png'
import type { CalendarPeriod } from './ExperienceCalendar.vue'

const items = [
  { date: 'Jun 2025 — Now', company: 'Noshaq', role: 'Employee', description: 'IT Support', image: noshaqLogo, current: true },
  { date: 'Feb — May 2025', company: 'Noshaq', role: 'Internship', description: 'Mobile development in Flutter.', image: noshaqLogo },
]

const periods: CalendarPeriod[] = [
  { label: 'Internship', start: '2025-02-10', end: '2025-05-23', tone: 'soft' },
  { label: 'Employee', start: '2025-06-23', end: null, tone: 'full' },
]

const sectionRef = ref<HTMLElement | null>(null)
let ctx: gsap.Context | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('.ledger-row').forEach((row) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 85%', toggleActions: 'play none none none' } })
      tl.from(row.querySelector('.ledger-rule'), { scaleX: 0, duration: 1.1, ease: 'expo.inOut' })
        .from(row.querySelector('.ledger-body')!.children, { y: 24, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out' }, 0.3)
    })
  }, sectionRef.value!)
})

onBeforeUnmount(() => ctx?.revert())
</script>

<style scoped>
.exp-logo {
  filter: grayscale(1);
  opacity: 0.75;
  transition: filter 0.4s ease, opacity 0.4s ease;
}
.ledger-row:hover .exp-logo {
  filter: none;
  opacity: 1;
}
</style>
