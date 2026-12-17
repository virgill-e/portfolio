<template>
  <figure ref="root" class="mb-16 md:mb-24">
    <figcaption class="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em]">
      <span class="text-text-muted">fig. 03 — Days on record</span>
      <span class="tabular-nums" aria-hidden="true">
        <span class="text-accent-primary">Day <span ref="readDay">{{ pad3(totalDays) }}</span></span>
        · <span ref="readDate">{{ fmt(today) }}</span>
        <span ref="readStatus" class="text-text-muted"> — Today</span>
      </span>
      <span class="sr-only">{{ summary }}</span>
    </figcaption>

    <div ref="scroller" class="cal-scroll overflow-x-auto pb-2" aria-hidden="true">
      <div class="cal-inner" :style="{ '--cell': `${cell}px`, '--gap': `${gap}px` }">
        <!-- Month ruler -->
        <div class="cal-months ml-[var(--labels)] font-mono text-[10px] uppercase tracking-[0.1em] text-text-muted">
          <span v-for="(m, w) in monthLabels" :key="w" class="whitespace-nowrap">{{ m }}</span>
        </div>
        <div class="flex gap-[var(--gap)]">
          <div class="cal-days w-[calc(var(--labels)-var(--gap))] font-mono text-[9px] uppercase text-text-muted">
            <span v-for="(d, r) in dayLabels" :key="r">{{ d }}</span>
          </div>
          <div
            class="cal-grid"
            :class="{ 'is-on': playing, 'is-done': done }"
            :style="{ '--step': `${step}ms` }"
            @pointerover="onHover"
            @pointerleave="showToday"
          >
            <span
              v-for="c in cells"
              :key="c.k"
              class="cal-cell"
              :class="[`is-${c.kind}`, { 'is-today': c.k === todayK }]"
              :data-k="c.k"
              :style="c.kind === 'pad' ? undefined : { '--i': c.i }"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
      <ul class="flex flex-wrap gap-x-6 gap-y-2">
        <li v-for="p in periodStats" :key="p.label" class="flex items-center gap-2">
          <span class="cal-swatch" :class="`is-${p.tone}`" aria-hidden="true" />
          {{ p.label }} <span class="tabular-nums text-text-primary">{{ p.days }}d</span>
        </li>
        <li class="flex items-center gap-2"><span class="cal-swatch is-off" aria-hidden="true" /> Between roles</li>
      </ul>
      <span class="tabular-nums">{{ fmt(first) }} → today</span>
    </div>
  </figure>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export interface CalendarPeriod {
  label: string
  /** YYYY-MM-DD, inclusive */
  start: string
  /** YYYY-MM-DD inclusive, or null for "ongoing" */
  end: string | null
  tone: 'soft' | 'full'
}

const props = defineProps<{ periods: CalendarPeriod[] }>()

type Kind = 'pad' | 'off' | 'soft' | 'full'
interface Cell { k: number; date: Date; kind: Kind; i: number; period?: CalendarPeriod }

const DURATION_MS = 2600
const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const dayDiff = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86_400_000)
const dateFmt = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'short' })
const fmt = (d: Date) => dateFmt.format(d)
const pad3 = (n: number) => String(n).padStart(3, '0')

// "Today" in Belgium, not in the runtime's zone: the page is server-rendered
// (UTC container) then hydrated in the visitor's browser, and both must agree.
const today = parse(
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()),
)
const first = props.periods.map((p) => parse(p.start)).reduce((a, b) => (a < b ? a : b))
const gridStart = addDays(first, -((first.getDay() + 6) % 7)) // Monday on/before the first day

const ranges = props.periods.map((p) => ({ p, from: parse(p.start), to: p.end ? parse(p.end) : today }))

const cells: Cell[] = []
{
  let i = 0
  const total = dayDiff(gridStart, today) + 1
  for (let k = 0; k < total; k++) {
    const date = addDays(gridStart, k)
    if (date < first) {
      cells.push({ k, date, kind: 'pad', i: -1 })
      continue
    }
    const hit = ranges.find((r) => date >= r.from && date <= r.to)
    cells.push({ k, date, kind: hit ? hit.p.tone : 'off', i: i++, period: hit?.p })
  }
}
const days = cells.filter((c) => c.kind !== 'pad')
const totalDays = days.length
const todayK = cells[cells.length - 1]!.k
const weeks = Math.ceil(cells.length / 7)
const step = DURATION_MS / totalDays

const dayLabels = ['Mon', '', 'Wed', '', 'Fri', '', '']
// A label needs ~3 columns; skip a month that starts too close to the previous label.
const MIN_LABEL_GAP = 3
let lastLabel = -MIN_LABEL_GAP
const monthLabels = Array.from({ length: weeks }, (_, w) => {
  const firstOfMonth = cells.slice(w * 7, w * 7 + 7).find((c) => c.date.getDate() === 1 && c.kind !== 'pad')
  let label = ''
  if (w === 0) label = `${monthFmt.format(first)} ${String(first.getFullYear()).slice(2)}`
  else if (firstOfMonth && w - lastLabel >= MIN_LABEL_GAP) {
    const m = monthFmt.format(firstOfMonth.date)
    label = firstOfMonth.date.getMonth() === 0 ? `${m} ${String(firstOfMonth.date.getFullYear()).slice(2)}` : m
  }
  if (label) lastLabel = w
  return label
})

const periodStats = props.periods.map((p) => ({ label: p.label, tone: p.tone, days: days.filter((c) => c.period === p).length }))
const summary = computed(
  () => `Calendar of ${totalDays} days from ${fmt(first)} to today: ${periodStats.map((p) => `${p.days} days ${p.label.toLowerCase()}`).join(', ')}.`,
)

const root = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const readDay = ref<HTMLElement | null>(null)
const readDate = ref<HTMLElement | null>(null)
const readStatus = ref<HTMLElement | null>(null)
const cell = ref(12)
const gap = ref(3)
const playing = ref(false)
const done = ref(false)

const statusOf = (c: Cell) => (c.k === todayK ? 'Today' : c.period?.label ?? 'Between roles')
const setReadout = (c: Cell) => {
  if (readDay.value) readDay.value.textContent = pad3(c.i + 1)
  if (readDate.value) readDate.value.textContent = fmt(c.date)
  if (readStatus.value) readStatus.value.textContent = ` — ${statusOf(c)}`
}
const showToday = () => setReadout(cells[cells.length - 1]!)
const onHover = (e: PointerEvent) => {
  if (!done.value) return
  const k = (e.target as HTMLElement).dataset?.k
  const c = k !== undefined ? cells[Number(k)] : undefined
  if (c && c.kind !== 'pad') setReadout(c)
}

// Fit the weeks to the available width; below 9px per cell, scroll horizontally instead.
const LABELS = 30
const fit = () => {
  const w = scroller.value?.clientWidth ?? 0
  const g = w < 700 ? 2 : 3
  gap.value = g
  cell.value = Math.max(9, Math.min(18, Math.floor((w - LABELS - (weeks - 1) * g) / weeks)))
  // On narrow screens the grid scrolls: rest on "today" unless the paint is running.
  if (!playing.value || done.value) requestAnimationFrame(() => scroller.value && (scroller.value.scrollLeft = scroller.value.scrollWidth))
}

// While painting on a scrolling grid, keep the painted day in view.
const follow = (c: Cell) => {
  const el = scroller.value
  if (!el || el.scrollWidth <= el.clientWidth) return
  const x = LABELS + Math.floor(c.k / 7) * (cell.value + gap.value)
  el.scrollLeft = x - el.clientWidth * 0.6
}

let ro: ResizeObserver | null = null
let st: ScrollTrigger | null = null
let counter: gsap.core.Tween | null = null
let doneTimer: ReturnType<typeof setTimeout> | undefined

const play = () => {
  if (playing.value) return
  playing.value = true
  const o = { d: 0 }
  counter = gsap.to(o, {
    d: totalDays - 1,
    duration: DURATION_MS / 1000,
    ease: 'none',
    onUpdate: () => {
      const c = days[Math.round(o.d)]!
      setReadout(c)
      follow(c)
    },
  })
  doneTimer = setTimeout(() => {
    done.value = true
    showToday()
  }, DURATION_MS + 600)
}

onMounted(() => {
  fit()
  ro = new ResizeObserver(fit)
  ro.observe(scroller.value!)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    done.value = true
    return
  }
  // No `once: true` here or on any trigger of the page: on a reload restored below a section,
  // triggers already past their start fire and kill themselves while GSAP is still looping over
  // its trigger list during create(), which throws ("reading 'end'") and shows the error page.
  // play() guards against running twice instead.
  st = ScrollTrigger.create({ trigger: root.value, start: 'top 75%', onEnter: play })
})

onBeforeUnmount(() => {
  ro?.disconnect()
  st?.kill()
  counter?.kill()
  clearTimeout(doneTimer)
})
</script>

<style scoped>
.cal-inner {
  --labels: 30px;
  width: max-content;
  min-width: 100%;
}
.cal-months,
.cal-grid {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: var(--cell);
  column-gap: var(--gap);
}
.cal-months {
  height: 1.4rem;
  overflow: visible;
}
.cal-grid,
.cal-days {
  grid-template-rows: repeat(7, var(--cell));
  row-gap: var(--gap);
}
.cal-days {
  display: grid;
  line-height: var(--cell);
}

.cal-cell {
  --fill: var(--color-border-subtle);
  background: var(--color-border-subtle);
}
.cal-cell.is-pad {
  visibility: hidden;
}
.is-soft {
  --fill: color-mix(in srgb, var(--color-accent-primary) 40%, transparent);
}
.is-full {
  --fill: var(--color-accent-primary);
}

/* Day-by-day paint: each cell flashes ink, then settles to its colour. */
.cal-grid.is-on:not(.is-done) .cal-cell:not(.is-pad) {
  animation: cal-fill 0.6s ease-out both;
  animation-delay: calc(var(--i) * var(--step));
}
@keyframes cal-fill {
  0% { background: var(--color-border-subtle); }
  1% { background: var(--color-text-primary); }
  100% { background: var(--fill); }
}
.cal-grid.is-done .cal-cell {
  background: var(--fill);
  transition: outline-color 0.2s ease;
}
.cal-grid.is-done .cal-cell:not(.is-pad):hover {
  outline: 1px solid var(--color-text-primary);
  outline-offset: 1px;
}

.cal-cell.is-today {
  position: relative;
  outline: 1px solid var(--color-text-primary);
  outline-offset: 1px;
}
.cal-grid.is-done .cal-cell.is-today::after {
  content: '';
  position: absolute;
  inset: -1px;
  border: 1px solid var(--color-accent-primary);
  animation: cal-ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
}
@keyframes cal-ping {
  75%, 100% { transform: scale(2.4); opacity: 0; }
}

.cal-swatch {
  display: inline-block;
  width: 10px;
  height: 10px;
  background: var(--fill);
}
.cal-swatch.is-off {
  --fill: var(--color-border-subtle);
}

.cal-scroll {
  scrollbar-width: thin;
}
</style>
