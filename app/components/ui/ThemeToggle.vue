<template>
  <button
    type="button"
    @click="toggleTheme"
    class="bp-link inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text-primary"
  >
    <svg class="theme-glyph" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" stroke-width="1" />
      <path d="M6 0.75a5.25 5.25 0 0 1 0 10.5z" fill="currentColor" />
    </svg>
    <!-- Label and glyph follow <html class> through CSS, not Vue state: the server can't know the
         visitor's theme, so the first paint is already right. Accessible name starts with the
         visible word (WCAG 2.5.3 label in name). -->
    <span class="theme-when-light">Light</span><span class="theme-when-dark">Dark</span>
    <span class="sr-only theme-when-light"> theme, switch to dark</span>
    <span class="sr-only theme-when-dark"> theme, switch to light</span>
  </button>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'

// Same key and rules as the THEME_INIT script in nuxt.config.ts, which applies the theme before
// first paint: a stored explicit choice wins, otherwise the OS/browser setting is followed live.
const STORAGE_KEY = 'theme'
let media = null

const readStored = () => {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'dark' || v === 'light' ? v : null
  } catch {
    return null
  }
}

const systemTheme = () => (media?.matches ? 'dark' : 'light')
const currentTheme = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

const applyTheme = (theme) => {
  const root = document.documentElement
  root.classList.remove('dark', 'light')
  root.classList.add(theme)
  root.setAttribute('data-theme', theme)
  root.style.colorScheme = theme
}

const toggleTheme = (event) => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Private mode / storage disabled: the switch still works for this visit.
  }

  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme(next)
    return
  }

  // Circular reveal from the click point.
  const x = event.clientX
  const y = event.clientY
  const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const transition = document.startViewTransition(() => applyTheme(next))
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
      { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
    )
  })
}

// Follow the OS setting live while the visitor hasn't picked a theme themselves.
const onSystemChange = () => {
  if (!readStored()) applyTheme(systemTheme())
}

// Keep several open tabs in sync when the choice changes in one of them.
const onStorage = (e) => {
  if (e.key === STORAGE_KEY) applyTheme(readStored() ?? systemTheme())
}

onMounted(() => {
  media = window.matchMedia('(prefers-color-scheme: dark)')
  // Safety net if the head script couldn't run (storage blocked, script stripped).
  applyTheme(readStored() ?? systemTheme())
  media.addEventListener('change', onSystemChange)
  window.addEventListener('storage', onStorage)
})

onBeforeUnmount(() => {
  media?.removeEventListener('change', onSystemChange)
  window.removeEventListener('storage', onStorage)
})
</script>

<style>
/* Essential for View Transitions API circular reveal */
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
  display: block;
  opacity: 1;
}

::view-transition-old(root) {
  z-index: 1;
}

::view-transition-new(root) {
  z-index: 9999;
}

.theme-glyph {
  transition: transform 0.6s cubic-bezier(0.7, 0, 0.2, 1);
}

/* Light by default; dark when <html class="dark">, or when the OS is dark and no class is set yet. */
.theme-when-dark {
  display: none;
}
:root.dark .theme-when-dark {
  display: inline;
}
:root.dark .theme-when-light {
  display: none;
}
:root.dark .theme-glyph {
  transform: rotate(180deg);
}
@media (prefers-color-scheme: dark) {
  :root:not(.light) .theme-when-dark {
    display: inline;
  }
  :root:not(.light) .theme-when-light {
    display: none;
  }
  :root:not(.light) .theme-glyph {
    transform: rotate(180deg);
  }
}
</style>
