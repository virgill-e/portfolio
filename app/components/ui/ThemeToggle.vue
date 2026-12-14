<template>
  <button
    type="button"
    @click="toggleTheme"
    class="bp-link inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text-primary"
  >
    <svg class="theme-glyph" :class="{ 'is-dark': isDark }" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" stroke-width="1" />
      <path d="M6 0.75a5.25 5.25 0 0 1 0 10.5z" fill="currentColor" />
    </svg>
    <!-- Accessible name starts with the visible word (WCAG 2.5.3 label in name). -->
    <span>{{ isDark ? 'Dark' : 'Light' }}</span><span class="sr-only"> theme, switch to {{ isDark ? 'light' : 'dark' }}</span>
  </button>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const isDark = ref(true)

const updateTheme = () => {
  if (isDark.value) {
    document.documentElement.classList.add('dark')
    document.documentElement.classList.remove('light')
    document.documentElement.setAttribute('data-theme', 'dark')
  } else {
    document.documentElement.classList.remove('dark')
    document.documentElement.classList.add('light')
    document.documentElement.setAttribute('data-theme', 'light')
  }
}

const toggleTheme = (event) => {
  // Check if browser supports View Transitions API
  if (!document.startViewTransition) {
    isDark.value = !isDark.value
    updateTheme()
    return
  }

  // Get the click position
  const x = event.clientX
  const y = event.clientY
  
  // Calculate final radius
  const endRadius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  )

  // Start the transition
  const transition = document.startViewTransition(() => {
    isDark.value = !isDark.value
    updateTheme()
  })

  // Animate the transition
  transition.ready.then(() => {
    const clipPath = [
      `circle(0px at ${x}px ${y}px)`,
      `circle(${endRadius}px at ${x}px ${y}px)`,
    ]

    document.documentElement.animate(
      {
        clipPath: clipPath,
      },
      {
        duration: 500,
        easing: 'ease-in-out',
        pseudoElement: '::view-transition-new(root)',
      }
    )
  })
}

onMounted(() => {
  // Initialize based on current class or system preference
  isDark.value = document.documentElement.classList.contains('dark') || 
                (!document.documentElement.classList.contains('light') && 
                 window.matchMedia('(prefers-color-scheme: dark)').matches)
  updateTheme()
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
.theme-glyph.is-dark {
  transform: rotate(180deg);
}
</style>
