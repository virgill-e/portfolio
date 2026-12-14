<template>
  <div class="relative min-h-app-screen overflow-x-hidden bg-bg-primary font-sans text-text-primary selection:bg-accent-primary selection:text-bg-primary">
    <LayoutBackground />

    <div class="relative z-10 flex min-h-app-screen flex-col px-5 md:px-10">
      <header class="grid grid-cols-12 items-center gap-4 pb-4 pt-5 font-mono text-[11px] uppercase tracking-[0.14em] md:pt-7">
        <a href="/" class="col-span-6 flex items-baseline gap-3 md:col-span-3" @click.prevent="handleGoHome">
          <span class="font-sans text-lg font-extrabold normal-case tracking-[-0.04em]">VB</span>
          <span class="text-text-muted">Portfolio ©26</span>
        </a>
        <p class="col-span-6 hidden text-text-muted md:block">[ERR] {{ code }} — {{ code === 404 ? 'Page not found' : 'Something broke' }}</p>
        <div class="col-span-6 flex justify-end md:col-span-3"><UiThemeToggle /></div>
      </header>
      <div class="bp-rule" />

      <div class="grid grid-cols-1 gap-8 pt-10 md:grid-cols-12 md:pt-16">
        <div class="flex flex-col gap-6 font-mono text-[11px] uppercase leading-[1.7] tracking-[0.12em] md:col-span-4">
          <p><span class="text-accent-primary">[E]</span>&nbsp; Signal lost</p>
          <p class="max-w-xs normal-case tracking-normal text-text-secondary">
            The page you're looking for has escaped. Catch it if you can — the cells below started as its number.
          </p>
          <button type="button" class="err-cta self-start" @click="handleGoHome">
            <span class="relative z-10">← Back home</span>
          </button>
        </div>
        <h1 class="err-code font-sans font-extrabold md:col-span-8 md:text-right" :aria-label="`Error ${code}`">{{ code }}</h1>
      </div>

      <section class="mb-16 mt-10 md:mb-24 md:mt-16" aria-label="Game of Life">
        <p class="mb-3 flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
          <span>fig. 404 — Conway's Game of Life</span>
          <span class="hidden md:inline">Seed: "404"</span>
        </p>
        <UiGameOfLife />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error?: NuxtError }>()
const code = computed(() => props.error?.statusCode ?? 404)

const handleGoHome = () => {
  clearError({ redirect: '/' })
}
</script>

<style scoped>
.err-code {
  font-size: clamp(7rem, 26vw, 24rem);
  line-height: 0.8;
  letter-spacing: -0.06em;
  font-variation-settings: 'wdth' 125;
}

.err-cta {
  position: relative;
  padding: 0.65rem 0.9rem;
  border: 1px solid var(--color-text-primary);
  overflow: hidden;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  transition: color 0.4s cubic-bezier(0.7, 0, 0.2, 1), border-color 0.4s ease;
}
.err-cta::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--color-accent-primary);
  transform: scaleX(0);
  transform-origin: right center;
  transition: transform 0.5s cubic-bezier(0.7, 0, 0.2, 1);
}
.err-cta:hover,
.err-cta:focus-visible {
  color: var(--color-bg-primary);
  border-color: var(--color-accent-primary);
}
.err-cta:hover::before,
.err-cta:focus-visible::before {
  transform: scaleX(1);
  transform-origin: left center;
}
</style>
