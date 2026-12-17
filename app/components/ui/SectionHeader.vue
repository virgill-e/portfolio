<template>
  <header ref="root" class="mb-14 md:mb-24">
    <div class="flex items-baseline justify-between gap-6 pb-3 font-mono text-[11px] uppercase tracking-[0.14em]">
      <p>
        <span class="text-accent-primary">[{{ index }}]</span>
        <span class="sr-only">{{ label }}</span>
        <span ref="labelEl" class="ml-2" aria-hidden="true">{{ label }}</span>
      </p>
      <p v-if="meta" class="sh-fade text-text-muted">{{ meta }}</p>
    </div>
    <div ref="ruleEl" class="bp-rule" />
    <h2 ref="titleEl" class="sh-title mt-5 font-sans font-extrabold uppercase md:mt-8">
      <span class="block overflow-hidden pt-[0.04em]"><span ref="lineEl" class="block whitespace-nowrap">{{ title }}</span></span>
    </h2>
  </header>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'

const props = defineProps<{ index: string; label: string; title: string; meta?: string }>()

const root = ref<HTMLElement | null>(null)
const labelEl = ref<HTMLElement | null>(null)
const ruleEl = ref<HTMLElement | null>(null)
const titleEl = ref<HTMLElement | null>(null)
const lineEl = ref<HTMLElement | null>(null)

let ctx: gsap.Context | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: root.value, start: 'top 80%', toggleActions: 'play none none none' },
      defaults: { ease: 'expo.out' },
    })
    tl.from(ruleEl.value, { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, 0)
      .from(lineEl.value, { yPercent: 110, duration: 1.1 }, 0.25)
      .fromTo(titleEl.value, { '--wdth': 62 }, { '--wdth': 100, duration: 1.6, ease: 'expo.inOut' }, 0.25)
      .from('.sh-fade', { opacity: 0, duration: 0.6 }, 0.4)
      .add(scramble(labelEl.value!, props.label, 0.6), 0.2)
  }, root.value!)
})

onBeforeUnmount(() => ctx?.revert())
</script>

<style scoped>
.sh-title {
  --wdth: 100;
  font-variation-settings: 'wdth' var(--wdth);
  font-size: clamp(3rem, 10vw, 9rem);
  line-height: 0.82;
  letter-spacing: -0.045em;
}
</style>
