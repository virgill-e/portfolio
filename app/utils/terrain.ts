/**
 * Real relief of Liège (BE), 16 × 16 km around the city centre.
 *
 * Source: Copernicus DEM GLO-30, tile N50 E005 — cropped, smoothed (σ ≈ 90 m, to
 * remove buildings from the surface model) and resampled to 512². Heights are stored
 * as 12-bit values in R·256 + G of /terrain/liege.png (north at the top).
 *
 * The same "cover" mapping is used by the shader (shaders/index.ts) and by geoAt(),
 * so the hero readout reports the elevation actually drawn under the cursor.
 */

export const TERRAIN = {
  url: '/terrain/liege.png',
  place: 'Liège, BE',
  north: 50.709722,
  south: 50.566111,
  west: 5.461667,
  east: 5.688333,
  minElevation: 51,
  maxElevation: 278,
  /** Metres between two contour lines; every 5th line is an index contour. */
  interval: 10,
  /** Share of the texture visible along the longest screen side. */
  zoom: 0.9,
  /** Texture-space pan per viewport height scrolled. */
  scrollPan: 0.015,
} as const

export interface Heightmap {
  width: number
  height: number
  /** Normalised heights 0..1, row 0 = north. */
  data: Float32Array
}

let pending: Promise<Heightmap> | null = null
let loaded: Heightmap | null = null

export function loadTerrain(): Promise<Heightmap> {
  pending ??= fetch(TERRAIN.url)
    .then((r) => {
      if (!r.ok) throw new Error(`terrain ${r.status}`)
      return r.blob()
    })
    .then((blob) => createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
    .then((bmp) => {
      const c = document.createElement('canvas')
      c.width = bmp.width
      c.height = bmp.height
      const ctx = c.getContext('2d', { willReadFrequently: true })!
      ctx.drawImage(bmp, 0, 0)
      const px = ctx.getImageData(0, 0, c.width, c.height).data
      const data = new Float32Array(c.width * c.height)
      for (let i = 0; i < data.length; i++) data[i] = (px[i * 4]! * 256 + px[i * 4 + 1]!) / 65520
      bmp.close()
      loaded = { width: c.width, height: c.height, data }
      return loaded
    })
  return pending
}

/** Screen position (CSS px, top-left origin) → texture uv (0..1, v = 0 north). Mirrors the shader. */
export function screenToUv(x: number, y: number, w: number, h: number, scroll: number) {
  const aspect = w / h
  const px = (x - 0.5 * w) / h
  const py = (0.5 * h - y) / h // y up
  const s = TERRAIN.zoom / Math.max(aspect, 1)
  const u = 0.5 + px * s
  const vUp = 0.5 + py * s + scroll * TERRAIN.scrollPan
  return { u, v: 1 - vUp }
}

/** Latitude / longitude / elevation under a screen point, or null before the data has loaded. */
export function geoAt(x: number, y: number, w: number, h: number, scroll: number) {
  if (!loaded) return null
  const { u, v } = screenToUv(x, y, w, h, scroll)
  const cu = Math.min(1, Math.max(0, u))
  const cv = Math.min(1, Math.max(0, v))
  const fx = cu * (loaded.width - 1)
  const fy = cv * (loaded.height - 1)
  const x0 = Math.floor(fx), y0 = Math.floor(fy)
  const x1 = Math.min(loaded.width - 1, x0 + 1), y1 = Math.min(loaded.height - 1, y0 + 1)
  const tx = fx - x0, ty = fy - y0
  const d = loaded.data, W = loaded.width
  const hN = (d[y0 * W + x0]! * (1 - tx) + d[y0 * W + x1]! * tx) * (1 - ty) + (d[y1 * W + x0]! * (1 - tx) + d[y1 * W + x1]! * tx) * ty
  return {
    lat: TERRAIN.north - cv * (TERRAIN.north - TERRAIN.south),
    lon: TERRAIN.west + cu * (TERRAIN.east - TERRAIN.west),
    elevation: TERRAIN.minElevation + hN * (TERRAIN.maxElevation - TERRAIN.minElevation),
  }
}
