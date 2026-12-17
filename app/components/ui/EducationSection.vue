<template>
  <section ref="sectionRef" class="relative w-full px-5 py-28 md:px-10 md:py-40">
    <UiSectionHeader index="02" label="Academic" title="Education" :meta="`${items.length} entries`" />

    <ol>
      <li v-for="(item, i) in items" :key="item.school" class="ledger-row">
        <div class="ledger-rule bp-rule" />
        <div class="ledger-body grid grid-cols-1 items-baseline gap-3 py-7 md:grid-cols-12 md:gap-8 md:py-10">
          <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted md:col-span-2">
            <span class="text-accent-primary">{{ String(i + 1).padStart(2, '0') }}</span>&nbsp; {{ item.year }}
          </p>
          <h3 class="ledger-title font-sans font-extrabold uppercase md:col-span-6">{{ item.school }}</h3>
          <p class="text-base text-text-secondary md:col-span-4 md:text-right md:text-lg">{{ item.degree }}</p>
        </div>
      </li>
    </ol>
    <div class="ledger-rule bp-rule" />
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'

const items = [
  { year: '2016 — 2021', school: 'Institut Notre Dame', degree: 'General of IT transition C.E.S.S.' },
  { year: '2021 — 2025', school: 'HELMo', degree: 'Bachelor in Computer Science, App Dev' },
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
