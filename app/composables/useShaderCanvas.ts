import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * Minimal WebGL2 full-screen fragment shader runner — no dependency.
 *
 * Uniforms provided to every fragment shader:
 *   u_res (vec2, device px)    u_dpr (float)       u_time (float, seconds, paused when hidden)
 *   u_mouse (vec2, 0..1, y up) u_mouseActive (0..1) u_scroll (float, viewport heights scrolled)
 *   u_intro (0..1, tweenable)  u_bg / u_ink / u_accent (vec3, read from CSS custom properties)
 *   u_dem (sampler2D, R16F, when `heightmap` is given)  u_demReady (0 until it has loaded)
 *
 * Pauses when off-screen or the tab is hidden, caps the pixel count, re-reads
 * colours when the theme class on <html> changes, and renders a single static
 * frame under prefers-reduced-motion.
 */

const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

export interface ShaderCanvasOptions {
  fragment: string
  /** CSS custom properties holding solid colours for u_bg / u_ink / u_accent. */
  colorVars?: { bg: string; ink: string; accent: string }
  maxDpr?: number
  /** Upper bound on canvas pixels; the effective DPR drops to stay under it. */
  maxPixels?: number
  /** Optional single-channel float texture bound to `u_dem` (e.g. a heightmap). */
  heightmap?: () => Promise<{ width: number; height: number; data: Float32Array }>
}

type Vec3 = [number, number, number]

export function useShaderCanvas(canvasRef: Ref<HTMLCanvasElement | null>, opts: ShaderCanvasOptions) {
  const supported = ref(true)
  /** Tween `state.intro` from 0 to 1 (e.g. with GSAP) to drive the reveal. */
  const state = { intro: 0 }

  const colorVars = opts.colorVars ?? { bg: '--bg-primary', ink: '--text-primary', accent: '--accent-primary' }
  const maxDpr = opts.maxDpr ?? 1.5
  const maxPixels = opts.maxPixels ?? 2_400_000

  let gl: WebGL2RenderingContext | null = null
  let program: WebGLProgram | null = null
  let loc: Record<string, WebGLUniformLocation | null> = {}
  let raf = 0
  let visible = true
  let reduceMotion = false
  let time = 0
  let last = 0
  let dpr = 1
  let dem: { width: number; height: number; data: Float32Array } | null = null
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, a: 0, ta: 0 }
  const colors: { bg: Vec3; ink: Vec3; accent: Vec3 } = { bg: [0, 0, 0], ink: [1, 1, 1], accent: [1, 1, 1] }

  let resizeObs: ResizeObserver | null = null
  let interObs: IntersectionObserver | null = null
  let themeObs: MutationObserver | null = null

  const readColor = (name: string): Vec3 => {
    const canvas = canvasRef.value!
    const probe = document.createElement('span')
    probe.style.cssText = `position:absolute;visibility:hidden;color:var(${name})`
    canvas.parentElement!.appendChild(probe)
    const raw = getComputedStyle(probe).color
    probe.remove()
    const nums = raw.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0]
    return [nums[0]! / 255, nums[1]! / 255, nums[2]! / 255]
  }

  const readColors = () => {
    colors.bg = readColor(colorVars.bg)
    colors.ink = readColor(colorVars.ink)
    colors.accent = readColor(colorVars.accent)
  }

  const compile = (type: number, src: string) => {
    const s = gl!.createShader(type)!
    gl!.shaderSource(s, src)
    gl!.compileShader(s)
    if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
      console.error('[shader]', gl!.getShaderInfoLog(s))
      return null
    }
    return s
  }

  const init = () => {
    const canvas = canvasRef.value
    if (!canvas) return false
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' })
    if (!gl) return false
    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, opts.fragment)
    if (!vs || !fs) return false
    program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[shader]', gl.getProgramInfoLog(program))
      return false
    }
    gl.useProgram(program)
    gl.bindVertexArray(gl.createVertexArray())
    loc = {}
    for (const n of ['u_res', 'u_dpr', 'u_time', 'u_mouse', 'u_mouseActive', 'u_scroll', 'u_intro', 'u_bg', 'u_ink', 'u_accent', 'u_dem', 'u_demReady']) {
      loc[n] = gl.getUniformLocation(program, n)
    }
    uploadDem()
    return true
  }

  const uploadDem = () => {
    if (!gl || !dem) return
    const tex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, dem.width, dem.height, 0, gl.RED, gl.FLOAT, dem.data)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(loc.u_dem!, 0)
  }

  const resize = () => {
    const canvas = canvasRef.value
    if (!canvas || !gl) return
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    if (w * h * dpr * dpr > maxPixels) dpr = Math.sqrt(maxPixels / (w * h))
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
    gl.viewport(0, 0, canvas.width, canvas.height)
    draw()
  }

  const draw = () => {
    const canvas = canvasRef.value
    if (!gl || !canvas) return
    gl.uniform2f(loc.u_res!, canvas.width, canvas.height)
    gl.uniform1f(loc.u_dpr!, dpr)
    gl.uniform1f(loc.u_time!, time)
    gl.uniform2f(loc.u_mouse!, mouse.x, mouse.y)
    gl.uniform1f(loc.u_mouseActive!, mouse.a)
    gl.uniform1f(loc.u_scroll!, Math.min(window.scrollY / window.innerHeight, 3))
    gl.uniform1f(loc.u_intro!, state.intro)
    gl.uniform3fv(loc.u_bg!, colors.bg)
    gl.uniform3fv(loc.u_ink!, colors.ink)
    gl.uniform3fv(loc.u_accent!, colors.accent)
    gl.uniform1f(loc.u_demReady!, dem ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const frame = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
    last = now
    time += dt
    const k = Math.min(1, dt * 5)
    mouse.x += (mouse.tx - mouse.x) * k
    mouse.y += (mouse.ty - mouse.y) * k
    mouse.a += (mouse.ta - mouse.a) * Math.min(1, dt * 2.5)
    draw()
    raf = requestAnimationFrame(frame)
  }

  const start = () => {
    if (raf || reduceMotion || !visible || document.hidden || !gl) return
    last = 0
    raf = requestAnimationFrame(frame)
  }
  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }

  const onPointerMove = (e: PointerEvent) => {
    const canvas = canvasRef.value
    if (!canvas) return
    const r = canvas.getBoundingClientRect()
    mouse.tx = (e.clientX - r.left) / r.width
    mouse.ty = 1 - (e.clientY - r.top) / r.height
    mouse.ta = 1
  }
  const onPointerOut = (e: PointerEvent) => {
    if (!e.relatedTarget) mouse.ta = 0
  }
  const onVisibility = () => (document.hidden ? stop() : start())
  const onScroll = () => {
    if (!raf) draw()
  }
  const onContextLost = (e: Event) => {
    e.preventDefault()
    stop()
  }
  const onContextRestored = () => {
    if (init()) {
      resize()
      start()
    }
  }

  onMounted(() => {
    const canvas = canvasRef.value
    if (!canvas || !init()) {
      supported.value = false
      return
    }
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    readColors()

    resizeObs = new ResizeObserver(resize)
    resizeObs.observe(canvas)
    interObs = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
      visible ? start() : stop()
    })
    interObs.observe(canvas)
    // Re-read colours synchronously so the View Transition snapshot already has the new grade.
    themeObs = new MutationObserver(() => {
      readColors()
      draw()
    })
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerout', onPointerOut, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('scroll', onScroll, { passive: true })
    canvas.addEventListener('webglcontextlost', onContextLost)
    canvas.addEventListener('webglcontextrestored', onContextRestored)

    if (reduceMotion) {
      state.intro = 1
      time = 12
    }
    resize()
    start()

    opts.heightmap?.()
      .then((hm) => {
        dem = hm
        uploadDem()
        draw()
      })
      .catch((err) => console.warn('[shader] heightmap unavailable', err))
  })

  onBeforeUnmount(() => {
    stop()
    resizeObs?.disconnect()
    interObs?.disconnect()
    themeObs?.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerout', onPointerOut)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('scroll', onScroll)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  })

  return { supported, state, draw }
}
