<template>
  <header
    ref="navRef"
    class="fixed inset-x-0 top-0 z-[9999] font-mono text-[11px] uppercase tracking-[0.14em] text-text-primary transition-colors duration-500"
    :class="isScrolled && !isMenuOpen ? 'bg-bg-primary/80 backdrop-blur-xl' : 'bg-transparent'"
  >
    <div class="grid grid-cols-12 items-center gap-4 px-5 pb-4 pt-5 md:px-10" :class="isScrolled ? 'md:pt-5' : 'md:pt-7'">
      <a href="#hero" class="nav-fade relative z-[2] col-span-6 flex items-baseline gap-3 md:col-span-3" @click.prevent="scrollTo('hero')">
        <span class="font-sans text-lg font-extrabold normal-case tracking-[-0.04em]">VB</span>
        <span class="text-text-muted">Portfolio ©26</span>
      </a>

      <nav class="nav-fade col-span-6 hidden gap-6 lg:flex xl:gap-8" aria-label="Primary">
        <a
          v-for="(item, i) in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          class="bp-link whitespace-nowrap"
          :aria-current="activeId === item.id ? 'true' : undefined"
          @click.prevent="scrollTo(item.id)"
        >
          <span :class="activeId === item.id ? 'text-accent-primary' : 'text-text-muted'">[0{{ i + 1 }}]</span> {{ item.label }}
        </a>
      </nav>

      <div class="nav-fade relative z-[2] col-span-6 flex items-center justify-end gap-5 lg:col-span-3">
        <span class="hidden items-center gap-3 xl:flex">
          <span class="live-dot" aria-hidden="true" />
          <span class="whitespace-nowrap text-text-muted tabular-nums" aria-label="Local time in Belgium">BE {{ clock }}</span>
        </span>
        <UiThemeToggle />
        <button
          type="button"
          class="bp-link lg:hidden"
          :aria-expanded="isMenuOpen"
          aria-controls="mobile-menu"
          @click="toggleMenu"
        >
          {{ isMenuOpen ? 'Close' : 'Menu' }}
        </button>
      </div>
    </div>

    <div class="relative">
      <div ref="ruleRef" class="bp-rule" />
      <div ref="progressRef" class="nav-progress" aria-hidden="true" />
    </div>

    <!-- Mobile menu (header drops its backdrop-filter while open so this fixed layer covers the viewport) -->
    <div
      id="mobile-menu"
      class="fixed inset-0 z-[1] flex flex-col justify-end bg-bg-primary px-5 pb-10 transition-[clip-path] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] lg:hidden"
      :style="{ clipPath: isMenuOpen ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)' }"
      :inert="!isMenuOpen"
    >
      <ul class="flex flex-col">
        <li v-for="(item, i) in navItems" :key="item.id" class="border-t border-border-subtle">
          <a
            :href="`#${item.id}`"
            class="flex items-baseline justify-between py-3 font-sans text-[clamp(2.25rem,11vw,4rem)] font-extrabold uppercase leading-none tracking-[-0.04em]"
            :class="activeId === item.id ? 'text-accent-primary' : 'text-text-primary'"
            @click.prevent="scrollTo(item.id)"
          >
            {{ item.label }}
            <span class="font-mono text-[11px] font-normal tracking-[0.14em] text-text-muted">[0{{ i + 1 }}]</span>
          </a>
        </li>
      </ul>
      <p class="mt-8 flex items-center gap-3 text-text-muted">
        <span class="live-dot" aria-hidden="true" /> BE {{ clock }}
      </p>
    </div>
  </header>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'

const navItems = [
  { label: 'About', id: 'about-me' },
  { label: 'Education', id: 'education' },
  { label: 'Experience', id: 'experience' },
  { label: 'Work', id: 'projects' },
  { label: 'Contact', id: 'contact' },
]

const navRef = ref<HTMLElement | null>(null)
const ruleRef = ref<HTMLElement | null>(null)
const progressRef = ref<HTMLElement | null>(null)
const isMenuOpen = ref(false)
const isScrolled = ref(false)
const activeId = ref('hero')
const clock = ref('--:--:--')

const timeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Brussels', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
})

const setScrollLock = (locked: boolean) => {
  document.documentElement.style.overflow = locked ? 'hidden' : ''
  document.body.style.overflow = locked ? 'hidden' : ''
}

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
  setScrollLock(isMenuOpen.value)
}

const scrollTo = (id: string) => {
  if (isMenuOpen.value) toggleMenu()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

const onScroll = () => {
  isScrolled.value = window.scrollY > 40
}
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isMenuOpen.value) toggleMenu()
}

let observer: IntersectionObserver | null = null
let clockTimer: ReturnType<typeof setInterval> | undefined
let ctx: gsap.Context | undefined

onMounted(() => {
  const tick = () => (clock.value = timeFmt.format(new Date()))
  tick()
  clockTimer = setInterval(tick, 1000)

  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)

  observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (activeId.value = e.target.id)),
    { rootMargin: '-40% 0px -60% 0px' },
  )
  ;['hero', ...navItems.map((i) => i.id)].forEach((id) => {
    const el = document.getElementById(id)
    if (el) observer!.observe(el)
  })

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ctx = gsap.context(() => {
    gsap.to(progressRef.value, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
    })
    if (reduce) return
    gsap.from(ruleRef.value, { scaleX: 0, duration: 1.4, ease: 'expo.inOut', delay: 0.1 })
    gsap.from('.nav-fade', { opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power1.out', delay: 0.5 })
  }, navRef.value!)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  clearInterval(clockTimer)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
  setScrollLock(false)
  ctx?.revert()
})
</script>

<style scoped>
.nav-progress {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 1px;
  background: var(--color-accent-primary);
  transform: scaleX(0);
  transform-origin: left center;
}

</style>
