// Jardim vintage: flores em aquarela que brotam por onde o cursor passa. A tinta é aplicada em camadas finas, uma por quadro, e por isso
// cada flor "seca" no papel com manchas próprias. Cada uma vive o seu tempo: brota, fica um pouco e some sozinha, sem lotar a página.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const TONS: Record<string, number[][]> = { // [matiz, saturação, luz]
    mista: [[348, 52, 60], [14, 58, 60], [328, 40, 58], [38, 60, 58], [286, 30, 58], [4, 54, 56], [264, 28, 62], [22, 56, 62]],
    quente: [[12, 60, 58], [24, 62, 60], [38, 64, 58], [4, 56, 54], [350, 52, 58]],
    fria: [[262, 30, 60], [222, 34, 60], [286, 30, 58], [196, 30, 56], [242, 28, 64]],
    rosa: [[346, 54, 64], [332, 44, 62], [356, 56, 62], [318, 34, 62]],
}
const r = (a = 1, b = 0) => b + Math.random() * (a - b), lim = (v: number) => Math.min(1, Math.max(0, v)), tinta = (h: number, s: number, l: number, a: number) => `hsla(${h + r(8) - 4},${s}%,${lim((l + r(10) - 5) / 100) * 100}%,${a})`
type Haste = { p: number[][]; a: number; ate: number; foi: number; v: number; e: number; cor: number[]; tipo: number; fim: boolean }
type Flor = { x: number; y: number; n: number; dura: number; e: number; cor: number[]; tipo: number }
type Pe = { c: HTMLCanvasElement; x: CanvasRenderingContext2D; h: Haste[]; f: Flor[]; seca: number; nasceu: number; indo: boolean }
interface Props { paleta: string; quantidade: number; escala: number; forca: number; vida: number; maximo: number; style?: React.CSSProperties }
/**
 * Jardim vintage
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function JardimVintage({ paleta = "mista", quantidade = 7, escala = 1.15, forca = 0.95, vida = 4, maximo = 16, style }: Props) {
    const ref = React.useRef<HTMLDivElement>(null), estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    React.useEffect(() => {
        const raiz = ref.current; if (estatico || !raiz) return
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5), cores = TONS[paleta] || TONS.mista, LG = Math.round(300 * Math.max(1, escala)), AL = Math.round(430 * Math.max(1, escala)), pes: Pe[] = [], rels = new Set<number>()
        const mancha = (x: CanvasRenderingContext2D, px: number, py: number, raio: number, c: number[], a: number, g = 0, est = 1.5) => { for (let i = 0; i < 2; i++) { const q = Math.max(0.6, raio * r(1.25, 0.75)); x.fillStyle = tinta(c[0], c[1], c[2], a); x.beginPath(); x.ellipse(px + (r() - 0.5) * raio * 0.25, py + (r() - 0.5) * raio * 0.25, q * est, q * r(1.1, 0.55), g + (r() - 0.5) * 0.35, 0, 6.2832); x.fill() } }
        const risco = (x: CanvasRenderingContext2D, a: number[], b: number[], c: number[], w: number, al: number) => { x.strokeStyle = tinta(c[0], c[1], c[2], al); x.lineWidth = Math.max(0.25, w * r(1.3, 0.8)); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke() }
        const VERDE = [96, 24, 33], MUSGO = [112, 22, 25]
        const some = (p: Pe) => { if (p.indo) return; p.indo = true; p.c.style.opacity = "0"; p.c.style.filter = "blur(3px)"; p.c.style.transform = `translateY(10px) rotate(${r(3, -3).toFixed(1)}deg)`; const id = window.setTimeout(() => { rels.delete(id); p.c.remove(); const i = pes.indexOf(p); if (i >= 0) pes.splice(i, 1) }, 2700); rels.add(id) }
        const planta = (X: number, Y: number, forte: number) => { // cada pé é uma folhinha própria: pode sumir sem apagar os vizinhos
            const c = document.createElement("canvas"); c.width = Math.round(LG * dpr); c.height = Math.round(AL * dpr); c.style.cssText = `position:absolute;left:${Math.round(X - LG / 2)}px;top:${Math.round(Y - AL + 34)}px;width:${LG}px;height:${AL}px;opacity:1;transform-origin:50% 92%;transition:opacity 2.6s ease,filter 2.6s ease,transform 2.6s ease;will-change:opacity`; raiz.appendChild(c)
            const x = c.getContext("2d")!; x.scale(dpr, dpr); const p: Pe = { c, x, h: [], f: [], seca: 0, nasceu: performance.now(), indo: false }, n = r() < 0.42 ? 2 : 1
            for (let i = 0; i < n; i++) { const e = escala * r(1.25, 0.66) * (0.82 + forte * 0.45) * (i ? 0.8 : 1), g = -Math.PI / 2 + (r() - 0.5) * 0.7 + (i ? (r() < 0.5 ? -0.3 : 0.3) : 0); p.h.push({ p: [[LG / 2 + r(14, -14), AL - 30 + r(8), g]], a: g, ate: Math.min(AL - 150, r(190, 74) * (0.6 + e * 0.5)), foi: 0, v: r(4.2, 2.4), e, cor: cores[Math.floor(Math.random() * cores.length)], tipo: Math.floor(Math.random() * 6), fim: false }) }
            pes.push(p); const vivos = pes.filter((q) => !q.indo); for (let i = 0; i < vivos.length - maximo; i++) some(vivos[i]) // passou do limite: a mais antiga se despede
        }
        const cresce = (p: Pe, h: Haste) => { const x = p.x
            for (let k = 0; k < Math.max(1, Math.round(h.v)); k++) {
                if (h.foi >= h.ate) { h.fim = true; break } const u = h.p[h.p.length - 1]; let g = u[2]; g += (-Math.PI / 2 - g) * 0.04 + (Math.random() - 0.5) * 0.13; const q = [u[0] + Math.cos(g) * 5, u[1] + Math.sin(g) * 5, g]; h.p.push(q); h.foi += 5; const t = h.foi / h.ate, w = (2.7 * (1 - t) + 0.9) * h.e
                for (let z = 0; z < 3; z++) { risco(x, u, q, MUSGO, w * 0.7, 0.26); risco(x, u, q, VERDE, w, 0.2) }
                if (t > 0.12 && t < 0.86 && Math.random() < 0.15) { const l = Math.random() < 0.5 ? -1 : 1, f = g + l * r(1.25, 0.6), c = r(30, 12) * h.e, px = q[0] + Math.cos(f) * c, py = q[1] + Math.sin(f) * c; for (let z = 0; z < 5; z++) mancha(x, (q[0] + px) / 2, (q[1] + py) / 2, r(6.5, 4) * h.e, [VERDE[0] + r(14) - 7, 26, 42], 0.09, f, 2.3); risco(x, q, [px, py], MUSGO, w * 0.35, 0.3) }
            }
            if (h.fim) { const u = h.p[h.p.length - 1]; p.f.push({ x: u[0], y: u[1], n: 0, dura: r(120, 74), e: h.e, cor: h.cor, tipo: h.tipo }); if (h.p.length > 16 && Math.random() > 0.45) { const z = h.p[Math.floor(h.p.length * r(0.8, 0.45))], l = Math.random() < 0.5 ? -1 : 1, f = z[2] + l * r(1.3, 0.8), c = r(24, 12) * h.e, b = [z[0] + Math.cos(f) * c, z[1] + Math.sin(f) * c]; for (let k = 0; k < 3; k++) risco(x, z, b, VERDE, 1.1 * h.e, 0.25); p.f.push({ x: b[0], y: b[1], n: 0, dura: r(90, 56), e: h.e * 0.62, cor: [h.cor[0] + 8, h.cor[1], h.cor[2] + 3], tipo: (h.tipo + 1 + Math.floor(Math.random() * 3)) % 6 }) } }
        }
        const PET = [8, 5, 7, 10, 13, 6]
        const abre = (x: CanvasRenderingContext2D, f: Flor) => { // cada quadro deixa uma camada fina de tinta; a flor vai abrindo
            f.n++; const t = lim(f.n / 52), ab = 0.16 + 0.84 * t * (2 - t), [h, s, l] = f.cor, e = f.e, n = PET[f.tipo], R = (f.tipo === 4 ? 8 : 10) * e * ab, cy = f.y - 10 * e * ab
            for (let i = 0; i < n; i++) { if (Math.random() > 0.76) continue; const a = -Math.PI / 2 + (i / n) * 6.2832 + (Math.random() - 0.5) * 0.3, d = R * r(1.55, 0.8) * (f.tipo === 2 ? 0.78 : 1), px = f.x + Math.cos(a) * d, py = cy + Math.sin(a) * d * 0.92; mancha(x, px, py, R * r(0.8, 0.54), Math.random() > 0.62 ? [h + 3, s - 8, l + 13] : [h, s, l], 0.066, a, f.tipo === 4 ? 2.3 : r(2.3, 1.5)); mancha(x, (px + f.x) / 2, (py + cy) / 2, R * 0.42, [h - 4, s + 10, l - 22], 0.048, a, 1.9) }
            mancha(x, f.x, cy + e, 5 * e * ab, [h - 6, s + 8, l - 26], 0.06, 0, 1.2); if (f.n > 12) for (let i = 0; i < 4; i++) { const a = r(6.28), d = r(5, 1) * e * ab; mancha(x, f.x + Math.cos(a) * d, cy + Math.sin(a) * d, r(1.9, 0.9) * e, [41, 78, 50], 0.12, a, 1) }
            if (f.n === Math.floor(f.dura) - 1) for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * 6.2832, d = R * 1.2; x.strokeStyle = tinta(h - 4, s, l - 24, 0.16); x.lineWidth = 0.7; x.beginPath(); x.ellipse(f.x + Math.cos(a) * d, cy + Math.sin(a) * d * 0.92, R * 1.15, R * 0.62, a, 0, 6.2832); x.stroke() } // borda de tinta seca
        }
        let raf = 0, ux = 0, uy = 0, anda = 0, ult = 0, resto = 0
        const laco = () => { // o crescimento anda pelo relógio (60 passos por segundo), igual em qualquer monitor
            let vivo = false; const agora = performance.now(); resto = Math.min(100, resto + (ult ? agora - ult : 16.7)); ult = agora; const passos = Math.floor(resto / 16.6); resto -= passos * 16.6
            pes.forEach((p) => { if (vida > 0 && !p.indo && agora - p.nasceu > (vida + 5) * 1000) { some(p); return } if (p.indo) return; if (p.h.length || p.f.length) { for (let k = 0; k < passos; k++) { p.h = p.h.filter((h) => { cresce(p, h); return !h.fim }); p.f = p.f.filter((f) => { abre(p.x, f); return f.n < f.dura }) } if (!p.h.length && !p.f.length) p.seca = agora + (vida > 0 ? vida * 1000 * r(1.25, 0.75) : 1e12); vivo = true } else if (!p.indo) { if (agora > p.seca) some(p); else if (vida > 0) vivo = true } }); raf = vivo ? requestAnimationFrame(laco) : 0; if (!vivo) ult = 0 }
        const passa = (e: PointerEvent) => {
            if (document.querySelector('[role="dialog"]')) return; const b = raiz.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (x < 0 || y < 0 || x > b.width || y > b.height) { ux = 0; return }
            const d = ux ? Math.hypot(x - ux, y - uy) : 0; ux = x; uy = y; anda += Math.min(d, 170); const passo = 900 / Math.max(1, quantidade); if (e.type === "pointerdown") anda += passo * 1.5; let k = 0; while (anda > passo && k++ < 2) { anda -= passo; planta(x + r(16, -16), y, lim(d / 60)) } if (pes.length && !raf) raf = requestAnimationFrame(laco)
        }
        window.addEventListener("pointermove", passa, { passive: true }); window.addEventListener("pointerdown", passa, { passive: true })
        return () => { cancelAnimationFrame(raf); rels.forEach((i) => clearTimeout(i)); pes.forEach((p) => p.c.remove()); window.removeEventListener("pointermove", passa); window.removeEventListener("pointerdown", passa) }
    }, [estatico, paleta, quantidade, escala, vida, maximo])
    return <div ref={ref} aria-hidden style={{ position: "relative", width: "100%", height: "100%", pointerEvents: "none", overflow: "hidden", opacity: forca, ...style }} />
}
JardimVintage.displayName = "Jardim vintage (flores)"
addPropertyControls(JardimVintage, {
    paleta: { type: ControlType.Enum, title: "Paleta", options: ["mista", "quente", "fria", "rosa"], optionTitles: ["Mista", "Quente", "Fria", "Rosa"], defaultValue: "mista" },
    quantidade: { type: ControlType.Number, title: "Quantidade", defaultValue: 7, min: 1, max: 20 },
    escala: { type: ControlType.Number, title: "Tamanho", defaultValue: 1.15, min: 0.4, max: 2.5, step: 0.05 },
    forca: { type: ControlType.Number, title: "Opacidade", defaultValue: 0.95, min: 0.1, max: 1, step: 0.05 },
    vida: { type: ControlType.Number, title: "Somem após", defaultValue: 4, min: 0, max: 60, unit: "s", description: "Tempo que cada flor fica no papel depois de abrir. 0 = para sempre." },
    maximo: { type: ControlType.Number, title: "Máx. de flores", defaultValue: 16, min: 3, max: 40, step: 1, displayStepper: true },
})
