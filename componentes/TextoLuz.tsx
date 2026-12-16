// Texto de vagalumes: pontos de luz soltos na mata voam e formam as palavras, na ordem da leitura. Começa quando o texto entra na tela
// e termina em pouco mais de dois segundos; se a pessoa rolar rápido, acelera para estar pronto quando o texto chega ao centro.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
const SERIF = '"Cormorant Garamond", Georgia, serif', M = 110
const lim = (v: number) => Math.min(1, Math.max(0, v)), suave = (t: number) => { const u = lim(t); return u * u * (3 - 2 * u) }
interface Props { texto: string; cor: string; brilho: string; maximo: number; alinha: "left" | "center"; duracao: number; style?: React.CSSProperties }
/**
 * Texto de vagalumes
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function TextoLuz({ texto = "", cor = "#F4EFE3", brilho = "#FFDF8E", maximo = 64, alinha = "left", duracao = 2, style }: Props) {
    const ref = React.useRef<HTMLParagraphElement>(null), tela = React.useRef<HTMLCanvasElement>(null), estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    const palavras = React.useMemo(() => texto.split(/\s+/).filter(Boolean), [texto])
    React.useEffect(() => {
        const p = ref.current, cv = tela.current; if (!p || !cv || estatico) return; const x = cv.getContext("2d")!, S = Array.from(p.querySelectorAll<HTMLElement>("[data-p]")), VOO = 0.95, total = Math.max(0.8, duracao), P1 = Math.max(0.1, total - VOO)
        const luz = document.createElement("canvas"); luz.width = luz.height = 32; { const c = luz.getContext("2d")!, g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "#FFFBE6"); g.addColorStop(0.22, brilho); g.addColorStop(0.5, "rgba(255,190,84,.28)"); g.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = g; c.fillRect(0, 0, 32, 32) }
        let W = 0, H = 0, mx = M, dpr = 1, pts: Float32Array = new Float32Array(0), n = 0, passo = 3, raf = 0, ant = 0, t = 0, rel = -1, vis = false, vivo = true, lento = 0
        const C = 8 // por ponto: destino x,y, origem x,y, início, curva, fase, fica aceso?
        const monta = () => {
            const b = p.getBoundingClientRect(); if (!b.width) return; mx = Math.max(0, Math.min(M, b.left - 2, document.documentElement.clientWidth - b.right - 2)); W = b.width + mx * 2; H = b.height + M * 2; dpr = Math.min(window.devicePixelRatio || 1, 1.5); cv.style.left = -mx + "px"; cv.style.width = W + "px"; cv.style.height = H + "px"; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
            const cs = getComputedStyle(p), fs = parseFloat(cs.fontSize), o = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!, L: number[] = []; passo = Math.max(2, Math.min(3.7, fs * 0.052))
            S.forEach((e, k) => {
                const r = e.getBoundingClientRect(), w = Math.ceil(r.width) + 8, h = Math.ceil(r.height) + 8; o.canvas.width = w; o.canvas.height = h; o.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`; try { (o as any).letterSpacing = cs.letterSpacing } catch {}
                const m = o.measureText("Ág"), A = m.fontBoundingBoxAscent || fs * 0.92, B = m.fontBoundingBoxDescent || fs * 0.29; o.fillText(e.textContent || "", 4, 4 + (r.height - A - B) / 2 + A); const d = o.getImageData(0, 0, w, h).data, t0 = S.length > 1 ? (k / (S.length - 1)) * P1 : 0
                for (let j = 0, li = 0; j < h; j += passo, li++) for (let i = (li % 2) * passo * 0.5; i < w; i += passo) if (d[(Math.round(j) * w + Math.round(i)) * 4 + 3] > 110) { const X = r.left - b.left + mx + i - 4, Y = r.top - b.top + M + j - 4, g = Math.random() * 6.283, q = 70 + Math.random() * 230; L.push(X, Y, X + Math.cos(g) * q, Y + Math.sin(g) * q * 0.7 + 20, t0 + Math.random() * 0.16, (Math.random() - 0.5) * 110, Math.random() * 6.283, Math.random() < 0.045 ? 1 : 0) }
            }); pts = new Float32Array(L); n = L.length / C
        }
        const pinta = () => { // as palavras de verdade aparecem no fim do voo, e a luz se apaga aos poucos
            S.forEach((e, k) => { const t0 = S.length > 1 ? (k / (S.length - 1)) * P1 : 0; e.style.opacity = rel < 0 ? "0" : suave((rel - t0 - VOO * 0.72) / 0.42).toFixed(3) })
        }
        const desenha = () => {
            x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter"
            for (let i = 0; i < n; i++) {
                const o = i * C, fica = pts[o + 7], q = rel < 0 ? -1 : (rel - pts[o + 4]) / VOO, pis = 0.5 + 0.5 * Math.sin(t * 2.1 + pts[o + 6] * 3); let a = 0, X = pts[o], Y = pts[o + 1], e = passo * 1.15
                if (q < 0) { if (i % 9) continue; a = 0.75 * pis * lento; X = pts[o + 2] + Math.sin(t * 0.8 + pts[o + 6]) * 12; Y = pts[o + 3] + Math.cos(t * 0.7 + pts[o + 6]) * 10; e = 4.2 }
                else if (q < 1) { const k = suave(q), c = Math.sin(k * Math.PI) * pts[o + 5], dx = X - pts[o + 2], dy = Y - pts[o + 3], l = Math.hypot(dx, dy) || 1; X = pts[o + 2] + dx * k - (dy / l) * c * 0.5; Y = pts[o + 3] + dy * k + (dx / l) * c * 0.5; a = (i % 9 ? lim(q * 4) : 1) * 0.95; e = passo * (2.1 - 0.95 * k) }
                else { const d = (q - 1) * VOO; a = fica ? 0.25 + 0.6 * pis : 0.95 * (1 - suave(d / 0.75)); if (a < 0.02) continue; e = fica ? passo * (0.95 + 0.5 * pis) : passo * 1.15 }
                a *= lim(X / 46) * lim((W - X) / 46) * lim(Y / 46) * lim((H - Y) / 46) + (q >= 1 || mx < 46 ? 1 : 0); x.globalAlpha = lim(a); x.drawImage(luz, X - e, Y - e, e * 2, e * 2)
            } x.globalAlpha = 1
        }
        const laco = (agora: number) => {
            raf = 0; const dt = Math.min(0.05, (agora - ant) / 1000 || 0.016); ant = agora; t += dt; const b = p.getBoundingClientRect(), A = window.innerHeight; lento = Math.min(1, lento + dt * 2)
            if (rel < 0 && b.top < A * 0.84) rel = 0; if (rel >= 0) { const ini = A * 0.84, fim = Math.max(A * 0.1, A * 0.6 - b.height / 2), alvo = lim((ini - b.top) / Math.max(60, ini - fim)) * total; rel += dt; if (rel < alvo) rel += (alvo - rel) * (1 - Math.exp(-7 * dt)) }
            if (rel < total + 1.2) pinta(); desenha(); if (vis && vivo) raf = requestAnimationFrame(laco)
        }
        const pede = () => { if (!raf && vis && vivo) { ant = performance.now(); raf = requestAnimationFrame(laco) } }
        pinta(); const refaz = () => { if (!vivo) return; monta(); pinta(); pede() }, ro = new ResizeObserver(refaz); ro.observe(p); (document as any).fonts?.ready?.then(refaz)
        const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; pede() }, { rootMargin: "15% 0px" }); io.observe(p)
        return () => { vivo = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() }
    }, [palavras, estatico, brilho, duracao, maximo])
    return (
        <div style={{ position: "relative", width: "100%", ...style }}>
            <p ref={ref} aria-label={texto} style={{ margin: 0, width: "100%", color: cor, textAlign: alinha, font: `500 clamp(30px,4.5vw,${maximo}px)/1.16 ${SERIF}`, letterSpacing: "-.008em", textWrap: "pretty" } as any}>{palavras.map((w, i) => <React.Fragment key={i}><span aria-hidden data-p="" style={{ display: "inline-block" }}>{w}</span> </React.Fragment>)}</p>
            {!estatico && <canvas ref={tela} aria-hidden style={{ position: "absolute", left: -M, top: -M, pointerEvents: "none", maxWidth: "none" }} />}
        </div>
    )
}
TextoLuz.displayName = "Texto de vagalumes"
addPropertyControls(TextoLuz, {
    texto: { type: ControlType.String, title: "Texto", displayTextArea: true, defaultValue: "Direito Ambiental levado a sério, desde a graduação." },
    cor: { type: ControlType.Color, title: "Cor", defaultValue: "#F4EFE3" }, brilho: { type: ControlType.Color, title: "Brilho", defaultValue: "#FFDF8E" },
    maximo: { type: ControlType.Number, title: "Tamanho máx.", defaultValue: 64, min: 24, max: 120, unit: "px" },
    duracao: { type: ControlType.Number, title: "Duração", defaultValue: 2, min: 0.8, max: 6, step: 0.1, unit: "s" },
    alinha: { type: ControlType.Enum, title: "Alinhar", options: ["left", "center"], optionTitles: ["Esquerda", "Centro"], defaultValue: "left" },
})
