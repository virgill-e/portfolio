import gsap from 'gsap'

const GLYPHS = '▮▯/\\_<>+=*01'

/**
 * Decode-style text reveal: characters resolve left to right behind a short
 * band of random glyphs. Changes text content only (no per-letter transforms).
 * Keep the readable copy in an sr-only sibling and mark the target aria-hidden.
 */
export function scramble(el: HTMLElement, text: string, duration = 0.7) {
  const o = { p: 0 }
  return gsap.to(o, {
    p: 1,
    duration,
    ease: 'none',
    onUpdate() {
      const n = Math.floor(o.p * text.length)
      let out = text.slice(0, n)
      for (let i = n; i < Math.min(text.length, n + 5); i++) {
        out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      }
      el.textContent = out
    },
    onComplete() {
      el.textContent = text
    },
  })
}
