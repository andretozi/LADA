// Rastro de flores: por onde o cursor (ou o dedo) passa, brotam flores da Mata Atlântica, que balançam e depois se recolhem.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
const FLORES = "https://framerusercontent.com/images/oZQsVKO4saiSPzvpTIOFaJsXg.webp"
const ATLAS: number[][] = [[6, 121, 193, 374, 103], [205, 163, 171, 332, 85], [382, 123, 217, 372, 98], [605, 69, 160, 426, 52], [771, 214, 210, 281, 105], [987, 111, 205, 384, 95], [1198, 6, 195, 489, 47], [1399, 76, 193, 419, 70], [1598, 84, 174, 411, 69], [1778, 180, 215, 315, 105]]
interface Props { tamanho: number; quantidade: number; duracao: number; espaco: number; style?: React.CSSProperties }
type Flor = { x: number; y: number; k: number; h: number; t: number; g: number; b: number; v: number; esp: boolean }

/**
 * Rastro de flores
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function RastroFlores({ tamanho = 150, quantidade = 46, duracao = 5, espaco = 54, style }: Props) {
    const ref = React.useRef<HTMLCanvasElement>(null), cfg = React.useRef({ tamanho, quantidade, duracao, espaco }); cfg.current = { tamanho, quantidade, duracao, espaco }
    const estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    React.useEffect(() => {
        const cv = ref.current; if (!cv || estatico) return
        const c = cv.getContext("2d")!, im = new Image(); let pronta = false, raf = 0, vivo = true, dpr = 1
        // só baixa as flores quando a seção está chegando
        const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { im.src = FLORES; io.disconnect() } }, { rootMargin: "900px" }); io.observe(cv)
        im.onload = () => { pronta = true }
        const F: Flor[] = []; let lx = -1e4, ly = -1e4, ult = -1, ant = 0
        const tam = () => { dpr = Math.min(window.devicePixelRatio || 1, 1.5); cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr) }
        const ro = new ResizeObserver(tam); ro.observe(cv); tam()
        const planta = (x: number, y: number) => {
            const o = cfg.current; let k = Math.floor(Math.random() * ATLAS.length); if (k === ult) k = (k + 1) % ATLAS.length; ult = k
            const menor = cv.clientWidth < 700 ? 0.72 : 1
            F.push({ x: x + (Math.random() - 0.5) * 26, y: y + 18 + Math.random() * 22, k, h: o.tamanho * menor * (0.66 + Math.random() * 0.6) * (ATLAS[k][3] / 260), t: 0, g: (Math.random() - 0.5) * 0.26, b: Math.random() * 6.28, v: o.duracao * (0.8 + Math.random() * 0.5), esp: Math.random() < 0.5 })
            const vivas = F.filter((f) => f.t < f.v); if (vivas.length > o.quantidade) vivas[0].t = Math.max(vivas[0].t, vivas[0].v)
            if (!raf) { ant = performance.now(); raf = requestAnimationFrame(laco) }
        }
        const mv = (e: PointerEvent) => {
            if (!pronta) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
            if (x < 0 || y < 0 || x > r.width || y > r.height) return
            if (Math.hypot(x - lx, y - ly) > cfg.current.espaco) { lx = x; ly = y; planta(x, y) }
        }
        const brota = (t: number) => { const s = 1.5; const u = Math.min(1, t) - 1; return 1 + (s + 1) * u * u * u + s * u * u } // cresce e passa um pouquinho do ponto
        const laco = (t: number) => {
            const dt = Math.min(0.05, (t - ant) / 1000); ant = t; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cv.clientWidth, cv.clientHeight)
            F.sort((a, b) => a.y - b.y)
            for (let i = F.length - 1; i >= 0; i--) { F[i].t += dt; if (F[i].t > F[i].v + 0.9) F.splice(i, 1) }
            for (const f of F) {
                const [sx, sy, sw, sh, ax] = ATLAS[f.k], e = brota(f.t / 0.75), s = f.t > f.v ? 1 - Math.min(1, (f.t - f.v) / 0.9) : 1, k = Math.max(0.001, e * (0.35 + 0.65 * s)), h = f.h * k, w = (f.h * sw) / sh * (0.55 + 0.45 * k)
                c.save(); c.translate(f.x, f.y); c.rotate(f.g * Math.min(1, e) + Math.sin(f.t * 1.5 + f.b) * 0.035); if (f.esp) c.scale(-1, 1); c.globalAlpha = Math.min(1, f.t * 5) * s * s
                c.drawImage(im, sx, sy, sw, sh, (-w * ax) / sw, -h, w, h); c.restore()
            }
            raf = vivo && F.length ? requestAnimationFrame(laco) : 0; if (!raf) c.clearRect(0, 0, cv.clientWidth, cv.clientHeight)
        }
        window.addEventListener("pointermove", mv, { passive: true }); window.addEventListener("pointerdown", mv, { passive: true })
        return () => { vivo = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerdown", mv) }
    }, [])
    return <canvas ref={ref} aria-hidden style={{ display: "block", width: "100%", height: "100%", pointerEvents: "none", ...style }} />
}
RastroFlores.displayName = "Rastro de flores"
addPropertyControls(RastroFlores, {
    tamanho: { type: ControlType.Number, title: "Tamanho", defaultValue: 150, min: 50, max: 320, step: 10, unit: "px" },
    quantidade: { type: ControlType.Number, title: "Máximo", defaultValue: 46, min: 5, max: 120, step: 1 },
    duracao: { type: ControlType.Number, title: "Duração", defaultValue: 5, min: 1, max: 20, step: 0.5, unit: "s" },
    espaco: { type: ControlType.Number, title: "Espaço", defaultValue: 54, min: 20, max: 200, step: 2, unit: "px" },
})
