// Jardim vintage: flores em aquarela que brotam por onde o cursor passa. A tinta é aplicada em camadas finas e quase transparentes,
// uma por quadro, e por isso cada flor "seca" no papel com manchas próprias. O fundo é transparente: o papel é o do próprio site.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const FOLHA = 760, SOBRA = 370 // a área é dividida em folhas que se sobrepõem, para nenhum canvas ficar grande demais
const TONS: Record<string, number[][]> = { // [matiz, saturação, luz]
    mista: [[348, 52, 60], [14, 58, 60], [328, 40, 58], [38, 60, 58], [286, 30, 58], [4, 54, 56], [264, 28, 62], [22, 56, 62]],
    quente: [[12, 60, 58], [24, 62, 60], [38, 64, 58], [4, 56, 54], [350, 52, 58]],
    fria: [[262, 30, 60], [222, 34, 60], [286, 30, 58], [196, 30, 56], [242, 28, 64]],
    rosa: [[346, 54, 64], [332, 44, 62], [356, 56, 62], [318, 34, 62]],
}
const r = (a = 1, b = 0) => b + Math.random() * (a - b), lim = (v: number) => Math.min(1, Math.max(0, v))
const tinta = (h: number, s: number, l: number, a: number) => `hsla(${h + r(8) - 4},${s}%,${lim((l + r(10) - 5) / 100) * 100}%,${a})`

type Haste = { p: number[][]; a: number; ate: number; foi: number; v: number; e: number; cor: number[]; tipo: number; fim: boolean }
type Flor = { x: number; y: number; n: number; dura: number; e: number; cor: number[]; tipo: number }
interface Props { paleta: string; quantidade: number; escala: number; forca: number; limpa: number; style?: React.CSSProperties }
/**
 * Jardim vintage
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function JardimVintage({ paleta = "mista", quantidade = 9, escala = 1.15, forca = 0.95, limpa = 14, style }: Props) {
    const ref = React.useRef<HTMLDivElement>(null), [n, setN] = React.useState(1)
    const estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    React.useEffect(() => { if (estatico || !ref.current) return; const o = new ResizeObserver((e) => setN(Math.max(1, Math.ceil(e[0].contentRect.height / FOLHA)))); o.observe(ref.current); return () => o.disconnect() }, [estatico])
    React.useEffect(() => {
        const raiz = ref.current; if (estatico || !raiz) return
        const cvs = Array.from(raiz.querySelectorAll("canvas")), dpr = Math.min(window.devicePixelRatio || 1, 1.5), hastes: Haste[][] = cvs.map(() => []), flores: Flor[][] = cvs.map(() => []), cores = TONS[paleta] || TONS.mista
        const cx = cvs.map((c) => { c.width = Math.round(c.clientWidth * dpr); c.height = Math.round(c.clientHeight * dpr); const x = c.getContext("2d")!; x.scale(dpr, dpr); x.lineCap = "butt"; return x })
        const mancha = (x: CanvasRenderingContext2D, px: number, py: number, raio: number, c: number[], a: number, g = 0, est = 1.5) => { for (let i = 0; i < 2; i++) { const q = Math.max(0.6, raio * r(1.25, 0.75)); x.fillStyle = tinta(c[0], c[1], c[2], a); x.beginPath(); x.ellipse(px + (r() - 0.5) * raio * 0.25, py + (r() - 0.5) * raio * 0.25, q * est, q * r(1.1, 0.55), g + (r() - 0.5) * 0.35, 0, 6.2832); x.fill() } }
        const risco = (x: CanvasRenderingContext2D, a: number[], b: number[], c: number[], w: number, al: number) => { x.strokeStyle = tinta(c[0], c[1], c[2], al); x.lineWidth = Math.max(0.25, w * r(1.3, 0.8)); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke() }
        const VERDE = [96, 24, 33], MUSGO = [112, 22, 25]
        const planta = (i: number, x: number, y: number, forte: number) => { const e = escala * r(1.25, 0.62) * (0.82 + forte * 0.5), g = -Math.PI / 2 + (r() - 0.5) * 0.75; hastes[i].push({ p: [[x + r(14) - 7, y + r(18, 6), g]], a: g, ate: r(190, 64) * (0.6 + e * 0.5), foi: 0, v: r(3.6, 1.8), e, cor: cores[Math.floor(Math.random() * cores.length)], tipo: Math.floor(Math.random() * 6), fim: false }); if (hastes[i].length > 46) hastes[i].shift() }
        const cresce = (x: CanvasRenderingContext2D, h: Haste, i: number) => {
            for (let k = 0; k < Math.max(1, Math.round(h.v)); k++) {
                if (h.foi >= h.ate) { h.fim = true; break } const u = h.p[h.p.length - 1]; let g = u[2]; g += (-Math.PI / 2 - g) * 0.04 + (Math.random() - 0.5) * 0.13; const q = [u[0] + Math.cos(g) * 5, u[1] + Math.sin(g) * 5, g]; h.p.push(q); h.foi += 5; const t = h.foi / h.ate, w = (2.7 * (1 - t) + 0.9) * h.e
                for (let z = 0; z < 3; z++) { risco(x, u, q, MUSGO, w * 0.7, 0.26); risco(x, u, q, VERDE, w, 0.2) }
                if (t > 0.12 && t < 0.86 && Math.random() < 0.15) { const l = Math.random() < 0.5 ? -1 : 1, f = g + l * r(1.25, 0.6), c = r(30, 12) * h.e, px = q[0] + Math.cos(f) * c, py = q[1] + Math.sin(f) * c; for (let z = 0; z < 5; z++) mancha(x, (q[0] + px) / 2, (q[1] + py) / 2, r(6.5, 4) * h.e, [VERDE[0] + r(14) - 7, 26, 42], 0.09, f, 2.3); risco(x, q, [px, py], MUSGO, w * 0.35, 0.3) }
            }
            if (h.fim) { const u = h.p[h.p.length - 1]; flores[i].push({ x: u[0], y: u[1], n: 0, dura: r(140, 84), e: h.e, cor: h.cor, tipo: h.tipo }); if (h.p.length > 16 && Math.random() > 0.5) { const z = h.p[Math.floor(h.p.length * r(0.8, 0.45))], l = Math.random() < 0.5 ? -1 : 1, f = z[2] + l * r(1.3, 0.8), c = r(24, 12) * h.e, b = [z[0] + Math.cos(f) * c, z[1] + Math.sin(f) * c]; for (let k = 0; k < 3; k++) risco(x, z, b, VERDE, 1.1 * h.e, 0.25); flores[i].push({ x: b[0], y: b[1], n: 0, dura: r(100, 60), e: h.e * 0.62, cor: [h.cor[0] + 8, h.cor[1], h.cor[2] + 3], tipo: (h.tipo + 1 + Math.floor(Math.random() * 3)) % 6 }) } }
        }
        const PET = [8, 5, 7, 10, 13, 6]
        const abre = (x: CanvasRenderingContext2D, f: Flor) => { // cada quadro deixa uma camada fina de tinta; a flor vai abrindo
            f.n++; const t = lim(f.n / 58), ab = 0.16 + 0.84 * t * (2 - t), [h, s, l] = f.cor, e = f.e, n = PET[f.tipo], R = (f.tipo === 4 ? 8 : 10) * e * ab, cy = f.y - 10 * e * ab
            for (let i = 0; i < n; i++) { if (Math.random() > 0.72) continue; const a = -Math.PI / 2 + (i / n) * 6.2832 + (Math.random() - 0.5) * 0.3, d = R * r(1.55, 0.8) * (f.tipo === 2 ? 0.78 : 1), px = f.x + Math.cos(a) * d, py = cy + Math.sin(a) * d * 0.92; mancha(x, px, py, R * r(0.8, 0.54), Math.random() > 0.62 ? [h + 3, s - 8, l + 13] : [h, s, l], 0.062, a, f.tipo === 4 ? 2.3 : r(2.3, 1.5)); mancha(x, (px + f.x) / 2, (py + cy) / 2, R * 0.42, [h - 4, s + 10, l - 22], 0.045, a, 1.9) }
            mancha(x, f.x, cy + e, 5 * e * ab, [h - 6, s + 8, l - 26], 0.06, 0, 1.2); if (f.n > 12) for (let i = 0; i < 4; i++) { const a = r(6.28), d = r(5, 1) * e * ab; mancha(x, f.x + Math.cos(a) * d, cy + Math.sin(a) * d, r(1.9, 0.9) * e, [41, 78, 50], 0.12, a, 1) }
            if (f.n === Math.floor(f.dura) - 1) for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * 6.2832, d = R * 1.2; x.strokeStyle = tinta(h - 4, s, l - 24, 0.16); x.lineWidth = 0.7; x.beginPath(); x.ellipse(f.x + Math.cos(a) * d, cy + Math.sin(a) * d * 0.92, R * 1.15, R * 0.62, a, 0, 6.2832); x.stroke() } // borda de tinta seca
        }
        let raf = 0, ult = 0, ux = 0, uy = 0, anda = 0, tem = false, some = false, rel = 0
        const laco = () => { let vivo = false; for (let i = 0; i < cvs.length; i++) { hastes[i] = hastes[i].filter((h) => { cresce(cx[i], h, i); return !h.fim }); flores[i] = flores[i].filter((f) => { abre(cx[i], f); return f.n < f.dura }); vivo = vivo || hastes[i].length + flores[i].length > 0 } raf = vivo ? requestAnimationFrame(laco) : 0 }
        const limpaTudo = () => { some = true; raiz.style.opacity = "0"; rel = window.setTimeout(() => { hastes.forEach((h) => (h.length = 0)); flores.forEach((f) => (f.length = 0)); cx.forEach((x, i) => x.clearRect(0, 0, cvs[i].clientWidth, cvs[i].clientHeight)); raiz.style.opacity = String(forca); some = tem = false }, 1900) }
        const passa = (e: PointerEvent) => {
            if (document.querySelector('[role="dialog"]')) return; const b = raiz.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (x < 0 || y < 0 || x > b.width || y > b.height) { ux = 0; return } ult = performance.now(); if (some) return
            const d = ux ? Math.hypot(x - ux, y - uy) : 0; ux = x; uy = y; anda += Math.min(d, 160); const passo = 340 / Math.max(1, quantidade), i = Math.min(cvs.length - 1, Math.floor(y / FOLHA)); if (e.type === "pointerdown") anda += passo * 3; let k = 0; while (anda > passo && k++ < 4) { anda -= passo; planta(i, x, y - (i * FOLHA - SOBRA), lim(d / 60)); tem = true } if (tem && !raf) raf = requestAnimationFrame(laco)
        }
        const relogio = window.setInterval(() => { if (tem && !some && limpa > 0 && performance.now() - ult > limpa * 1000) limpaTudo() }, 1000)
        window.addEventListener("pointermove", passa, { passive: true }); window.addEventListener("pointerdown", passa, { passive: true })
        return () => { cancelAnimationFrame(raf); clearInterval(relogio); clearTimeout(rel); window.removeEventListener("pointermove", passa); window.removeEventListener("pointerdown", passa) }
    }, [estatico, n, paleta, quantidade, escala, forca, limpa])
    return (
        <div ref={ref} aria-hidden style={{ position: "relative", width: "100%", height: "100%", pointerEvents: "none", overflow: "hidden", opacity: forca, transition: "opacity 1.8s ease", ...style }}>
            {!estatico && Array.from({ length: n }, (_, i) => <canvas key={`${n}-${i}`} style={{ position: "absolute", left: 0, width: "100%", top: i * FOLHA - SOBRA, height: FOLHA + SOBRA + 60, display: "block" }} />)}
        </div>
    )
}
JardimVintage.displayName = "Jardim vintage (flores)"
addPropertyControls(JardimVintage, {
    paleta: { type: ControlType.Enum, title: "Paleta", options: ["mista", "quente", "fria", "rosa"], optionTitles: ["Mista", "Quente", "Fria", "Rosa"], defaultValue: "mista" },
    quantidade: { type: ControlType.Number, title: "Quantidade", defaultValue: 9, min: 1, max: 30 },
    escala: { type: ControlType.Number, title: "Tamanho", defaultValue: 1.15, min: 0.4, max: 2.5, step: 0.05 },
    forca: { type: ControlType.Number, title: "Opacidade", defaultValue: 0.95, min: 0.1, max: 1, step: 0.05 },
    limpa: { type: ControlType.Number, title: "Limpa após", defaultValue: 14, min: 0, max: 120, unit: "s", description: "0 = as flores ficam para sempre." },
})
