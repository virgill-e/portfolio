<template>
  <section ref="root" class="bp-hero relative w-full overflow-hidden text-text-primary h-app-screen">
    <!-- Registration marks on the frame corners -->
    <span v-for="c in corners" :key="c" class="bp-crop" :class="`bp-crop--${c}`" aria-hidden="true" />

    <div class="relative z-10 flex h-full flex-col px-5 pt-[60px] md:px-10 md:pt-[72px]">
      <!-- Middle: annotations -->
      <div class="grid flex-1 grid-cols-12 gap-4 pt-6 font-mono text-[11px] uppercase leading-[1.7] tracking-[0.12em] md:pt-8 md:text-xs">
        <div class="col-span-12 flex gap-5 md:col-span-6">
          <span class="bp-fade text-accent-primary">[A]</span>
          <p>
            <span class="sr-only">Full-stack developer. Web and mobile applications. Based in Belgium.</span>
            <span v-for="(line, i) in roleLines" :key="i" ref="roleEls" class="block min-h-[1.7em]" aria-hidden="true" />
          </p>
        </div>
        <div class="bp-fade col-span-3 col-start-10 hidden text-right text-text-muted md:block" aria-hidden="true">
          <p>Survey — {{ TERRAIN.place }}</p>
          <p class="tabular-nums"><span ref="readGeo">{{ fmtGeo(TERRAIN_CENTRE.lat, TERRAIN_CENTRE.lon) }}</span> · <span ref="readAlt">———</span> m</p>
          <p>Contour interval {{ TERRAIN.interval }} m</p>
        </div>
      </div>

      <!-- Name -->
      <p class="bp-fade mb-1 hidden text-right font-mono text-[11px] tracking-[0.12em] text-text-muted md:block" aria-hidden="true">
        (fig. 01 — developer, full-stack)
      </p>
      <h1 ref="nameEl" class="bp-name font-sans font-extrabold uppercase" aria-label="Virgile Bigaré">
        <span class="bp-mask block"><span ref="line1" class="bp-line">Virgile</span></span>
        <span class="bp-mask block"><span ref="line2" class="bp-line">Bigaré</span></span>
      </h1>

      <div class="bp-rule" />

      <!-- Bottom bar -->
      <div class="grid grid-cols-12 items-center gap-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em] md:py-4">
        <a href="#projects" class="bp-cta bp-fade col-span-8 md:col-span-4">
          <span class="relative z-10">Explore the work</span>
          <span class="relative z-10 text-text-muted bp-cta-count">(10)</span>
          <svg class="bp-cta-arrow relative z-10" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M6 1v10M1.5 6.5 6 11l4.5-4.5" stroke="currentColor" stroke-width="1.25" />
          </svg>
        </a>
        <span class="bp-fade col-span-4 hidden text-text-muted md:block">Nuxt · Vue · Flutter · Swift · Kotlin</span>
        <div class="bp-fade col-span-4 flex items-center justify-end gap-3 text-text-muted" aria-hidden="true">
          <span>Scroll</span>
          <span class="bp-ruler"><span ref="rulerFill" class="bp-ruler-fill" /></span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { TERRAIN, geoAt, loadTerrain } from '~/utils/terrain'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'

const corners = ['tl', 'tr', 'bl', 'br']
const roleLines = ['Full-stack developer', 'Web & mobile applications', 'Based in Belgium — UTC+1']

const root = ref<HTMLElement | null>(null)
const nameEl = ref<HTMLElement | null>(null)
const line1 = ref<HTMLElement | null>(null)
const line2 = ref<HTMLElement | null>(null)
const roleEls = ref<HTMLElement[]>([])
const readGeo = ref<HTMLElement | null>(null)
const readAlt = ref<HTMLElement | null>(null)
const rulerFill = ref<HTMLElement | null>(null)

let ctx: gsap.Context | undefined
let pending = 0
const pointer = { x: 0, y: 0 }

const TERRAIN_CENTRE = { lat: (TERRAIN.north + TERRAIN.south) / 2, lon: (TERRAIN.west + TERRAIN.east) / 2 }
const fmtGeo = (lat: number, lon: number) => `${lat.toFixed(4)}°N ${lon.toFixed(4)}°E`

// Live readout of the real coordinates and elevation drawn under the cursor.
const updateReadout = () => {
  const g = geoAt(pointer.x, pointer.y, window.innerWidth, window.innerHeight, Math.min(window.scrollY / window.innerHeight, 3))
  if (!g) return
  if (readGeo.value) readGeo.value.textContent = fmtGeo(g.lat, g.lon)
  if (readAlt.value) readAlt.value.textContent = String(Math.round(g.elevation)).padStart(3, '0')
}

const onPointerMove = (e: PointerEvent) => {
  pointer.x = e.clientX
  pointer.y = e.clientY
  if (pending) return
  pending = requestAnimationFrame(() => {
    pending = 0
    updateReadout()
  })
}

onMounted(async () => {
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  pointer.x = window.innerWidth / 2
  pointer.y = window.innerHeight / 2
  loadTerrain().then(updateReadout, () => {})

  // Width-axis animation needs the real font metrics; don't wait forever though.
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))])
  // The component may have been unmounted during the wait: its refs are null by then.
  if (!root.value) return

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const lines = roleEls.value

  ctx = gsap.context(() => {
    if (reduce) {
      lines.forEach((el, i) => (el.textContent = roleLines[i] ?? ''))
      gsap.set([line1.value, line2.value], { y: 0, yPercent: 0 })
      gsap.set('.bp-rule', { scaleX: 1 })
      gsap.set('.bp-fade, .bp-crop', { opacity: 1 })
      gsap.set(nameEl.value, { '--wdth': 125 })
      return
    }

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    tl.to('.bp-crop', { opacity: 1, duration: 0.4, stagger: 0.06 }, 0)
      .fromTo('.bp-rule', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.inOut' }, 0.1)
      .to('.bp-fade', { opacity: 1, duration: 0.6, stagger: 0.04, ease: 'power1.out' }, 0.5)
      .fromTo([line1.value, line2.value], { y: 0, yPercent: 140 }, { yPercent: 0, duration: 1.3, stagger: 0.1 }, 0.55)
      .fromTo(nameEl.value, { '--wdth': 62 }, { '--wdth': 125, duration: 2, ease: 'expo.inOut' }, 0.55)
    lines.forEach((el, i) => tl.add(scramble(el, roleLines[i] ?? '', 0.7), 0.9 + i * 0.16))

    // Scroll: the name condenses and lifts away, the ruler fills.
    gsap.to(nameEl.value, {
      '--squeeze': 45,
      yPercent: -18,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom top', scrub: true },
    })
    gsap.to(rulerFill.value, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom top', scrub: true },
    })
  }, root.value!)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(pending)
  window.removeEventListener('pointermove', onPointerMove)
  ctx?.revert()
})
</script>

<style scoped>
.bp-rule {
  transform: scaleX(0);
}
/* Sized so "VIRGILE" at wdth 125 (≈4.9em wide) spans the content width; capped by height. */
.bp-name {
  --wdth: 62;
  --squeeze: 0;
  font-variation-settings: 'wdth' calc(var(--wdth) - var(--squeeze));
  font-size: min(calc((100vw - 2.5rem) / 4.95), 30vh);
  line-height: 0.8;
  letter-spacing: -0.045em;
  padding-bottom: 0.06em;
}
@media (min-width: 768px) {
  .bp-name {
    font-size: min(calc((100vw - 5rem) / 4.95), 31vh);
  }
}
.bp-mask {
  overflow: hidden;
  padding-top: 0.04em;
}
.bp-line {
  display: block;
  white-space: nowrap;
  /* 140%: the É acute sits above the line box and would peek out at 105%. */
  transform: translateY(140%);
}

.bp-fade,
.bp-crop {
  opacity: 0;
}

.bp-crop {
  position: absolute;
  z-index: 20;
  width: 14px;
  height: 14px;
  border-color: var(--color-text-primary);
  pointer-events: none;
}
.bp-crop--tl { top: 10px; left: 10px; border-top: 1px solid; border-left: 1px solid; }
.bp-crop--tr { top: 10px; right: 10px; border-top: 1px solid; border-right: 1px solid; }
.bp-crop--bl { bottom: 10px; left: 10px; border-bottom: 1px solid; border-left: 1px solid; }
.bp-crop--br { bottom: 10px; right: 10px; border-bottom: 1px solid; border-right: 1px solid; }

.bp-cta {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  justify-self: start;
  padding: 0.7rem 1rem;
  margin-left: -1rem;
  overflow: hidden;
  transition: color 0.4s cubic-bezier(0.7, 0, 0.2, 1);
}
.bp-cta::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--color-accent-primary);
  transform: scaleX(0);
  transform-origin: right center;
  transition: transform 0.5s cubic-bezier(0.7, 0, 0.2, 1);
}
.bp-cta:hover,
.bp-cta:focus-visible {
  color: var(--color-bg-primary);
}
.bp-cta:hover .bp-cta-count,
.bp-cta:focus-visible .bp-cta-count {
  color: inherit;
}
.bp-cta:hover::before,
.bp-cta:focus-visible::before {
  transform: scaleX(1);
  transform-origin: left center;
}
.bp-cta-arrow {
  transition: transform 0.5s cubic-bezier(0.7, 0, 0.2, 1);
}
.bp-cta:hover .bp-cta-arrow {
  transform: translateY(3px);
}

.bp-ruler {
  position: relative;
  width: 72px;
  height: 7px;
  background-image: repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 8px);
  opacity: 0.8;
}
.bp-ruler-fill {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: var(--color-accent-primary);
  transform: scaleX(0.04);
  transform-origin: left center;
}
</style>
