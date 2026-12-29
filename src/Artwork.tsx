import { createContext, useContext, useEffect, useRef, type CSSProperties } from 'react'

export const LightMode = createContext(false)
const hues = [170, 258, 22, 203, 44, 327, 187, 291, 151, 222, 352, 78]

export function accent(index: number): CSSProperties {
  return { '--hue': hues[index % hues.length] } as CSSProperties
}
export const profileIndex = (id: string) => Number(id.slice(1)) - 1

const { cos, sin, PI } = Math
const tau = 2 * PI
type Point = [number, number]

// These are decorative signatures keyed to catalog IDs. No measurements enter the drawing.
function curve(index: number, t: number, u: number): Point {
  const variant = Math.floor(index / 6)
  const a = t + variant * 0.27
  const phase = u * tau
  const lobes = variant % 3
  switch (index % 6) {
    case 0: {
      const r = 1 + .34 * cos(3*t + phase*.6) + .12 * cos(a + phase)
      return [r * cos(2*t) + .15*sin(a), r * sin(2*t) + .18*cos(3*a)]
    }
    case 1: {
      const r = .95 + .18 * cos((5+lobes)*t + 3*u)
      return [r * cos(t) + .35 * sin(3*a+phase*.65), .8 * sin(t) + .5 * cos((2+lobes)*a + phase*.88)]
    }
    case 2: {
      const r = .83 + .36*cos(phase) + .19*sin((3+lobes)*a + 2*u)
      return [r*cos(t)+.13*sin(phase), r*sin(t)*.79 + .24*sin(phase) + .27*cos(2*a+u)]
    }
    case 3:
      return [cos(a+u) + .26*sin(3*t+phase), .76*sin(2*t+u) + .35*cos(a+phase)]
    case 4: {
      const r = .89 + .25*cos((4+lobes)*a + phase) + .17*sin(phase)
      return [r*cos(t) + .21*sin(a*2), r*sin(t) + .14*cos(phase + a)]
    }
    default:
      return [cos(2*a+u) + .34*sin((3+lobes)*t + phase), .88*sin(2*t) + .29*sin(3*a+phase)]
  }
}

function draw(canvas: HTMLCanvasElement, index: number, light: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const hue = hues[index % hues.length]
  const angle = .42 * index - .4
  const lines: Point[][] = []
  let x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity
  for (let i = 0; i < 46; i++) {
    const points: Point[] = []
    for (let j = 0; j < 192; j++) {
      const [x, y] = curve(index, j*tau/192, i/46)
      const px = x*cos(angle) - y*sin(angle)
      const py = y*cos(angle) + x*sin(angle)
      x1 = Math.min(x1, px)
      x2 = Math.max(x2, px)
      y1 = Math.min(y1, py)
      y2 = Math.max(y2, py)
      points.push([px, py])
    }
    lines.push(points)
  }
  ctx.setTransform(canvas.width/128, 0, 0, canvas.height/108, 0, 0)
  ctx.clearRect(0, 0, 128, 108)
  ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
  ctx.lineWidth = .68
  const gradient = ctx.createLinearGradient(30, 4, 98, 106)
  gradient.addColorStop(0, `hsl(${hue - 5} 100% ${light ? '42%' : '78%'})`)
  gradient.addColorStop(.52, `hsl(${hue} 98% ${light ? '34%' : '63%'})`)
  gradient.addColorStop(1, `hsl(${hue + 15} 91% ${light ? '32%' : '57%'})`)
  ctx.strokeStyle = gradient
  for (const [i, points] of lines.entries()) {
    ctx.globalAlpha = .26 + .34*(i/lines.length)
    ctx.beginPath()
    for (const [x, y] of points) {
      ctx.lineTo(6 + 116 * (x-x1)/(x2-x1), 4 + 100 * (y-y1)/(y2-y1))
    }
    ctx.closePath()
    ctx.stroke()
  }
}

export function Signature({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const light = useContext(LightMode)
  useEffect(() => {
    const node = ref.current!
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        draw(node, profileIndex(id), light)
        observer.disconnect()
      }
    }, { rootMargin: '320px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [id, light])
  return <canvas className="signature" width="384" height="324" ref={ref} aria-hidden="true" />
}
