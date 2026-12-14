<template>
  <div class="pointer-events-none fixed inset-x-0 top-0 z-0" style="height: 100lvh" aria-hidden="true">
    <canvas v-show="supported" ref="canvas" class="block h-full w-full" />
    <div v-if="!supported" class="bp-bg-fallback absolute inset-0" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { topoFrag } from '~/shaders'

const props = withDefaults(defineProps<{ delay?: number }>(), { delay: 0.3 })

const canvas = ref<HTMLCanvasElement | null>(null)
const { supported, state } = useShaderCanvas(canvas, { fragment: topoFrag, heightmap: loadTerrain })

let tween: gsap.core.Tween | null = null
let unmounted = false
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const t0 = performance.now()
  // Start the survey wave once the relief is there (keeps the intended delay if it loads fast).
  loadTerrain()
    .catch(() => null)
    .then(() => {
      if (unmounted) return
      const waited = (performance.now() - t0) / 1000
      tween = gsap.to(state, { intro: 1, duration: 2.6, ease: 'power2.inOut', delay: Math.max(0, props.delay - waited) })
    })
})
onBeforeUnmount(() => {
  unmounted = true
  tween?.kill()
})
</script>

<style scoped>
.bp-bg-fallback {
  background-color: var(--bg-primary);
  background-image: radial-gradient(color-mix(in srgb, var(--text-primary) 14%, transparent) 1px, transparent 1px);
  background-size: 32px 32px;
}
</style>
