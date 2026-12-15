// Globo da LADA: a Terra em pontos com as fotos dos eventos em órbita.
// Arraste, role a página ou clique em uma foto para abrir o álbum.
import * as React from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Continentes: grade de 2,5 graus (Natural Earth, domínio público), 1 bit por célula
const TERRA = ".000000000ff9ffffe.000000133fcfffff000700000000c.00000129900fffff00000000e001f8.000003c034003fff00000006007ff8008.8040007c6fe01ffe000000061dfffff7f8.07ffffd43b381ff80001fe05ebffffffffff.f3fffffffc3e1fc04007fd3fffffffffffff.00fffffff51c1f00800f7ffffffffffffffe.03ffffffc0600e00003e7ffffffffffffef8.01e07fffe07e0000003e7fffffffffff808.00801ffff87e00000214fffffffffffe038.00000ffffeff80000d1fffffffffffff03.000007ffffffc00003ffffffffffffff.000003fffff4e00003ffffffffffffff.000003fffffc000001fff5f7fffffffe.000003fffff0000001ebe0effffffffc4.000003ffffe000000f86f6f3fffffff08.000001ffffc000000f029ff3fffffe208.000001ffffc0000000f007ffffffff13.0000007fff80000007f003ffffffff04.0000005ffe0000000ffeebffffffff8.0000003fc10000000fffffefffffff8.0000000f810000003ffffdf3ffffff.00000007800000003ffffdfe1ffffe8.00000003880000007ffffeff0fe7e.00000003d81800003ffffefe07c3d.00000000780000007fffff780781e08.000000000e0000007fffffe00301f0c.00000000002800003fffff9003016.00000000017f00001ffffff00001002.00000000007f80000fbffff000808.00000000007ff000000fffe0000186.0000000000fff000000fffc00000ce.0000000000fffc00000fff800000ce8c.0000000000ffff80000fff0000004083c.0000000000ffffc00007ff0000002001e.0000000000ffffc00007ff00000001a08.00000000007fff800007ff.00000000007fff000007ff100000000c.00000000001fff000007ff300000007e4.00000000000fff000007fc300000007fe.00000000000fff000007fc60000003fff.00000000000ffc000003fc60000007fff.00000000000ff8000003f800000007fff8.00000000001ff0000001f800000003fff8.00000000001ff0000001f000000003fff8.00000000001fe0000001c000000003c3f8.00000000001f80000000000000000000f.00000000001f000000000000000000002002.00000000003c000000000000000000002004.00000000001c000000000000000000000008.00000000003800000000000000000000001.000000000038.0000000000308.000000000018....0000000000008"
const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const pontos: number[] = []
TERRA.split(".").forEach((linha, j) => {
    const lat = ((83.75 - j * 2.5) * Math.PI) / 180, passo = Math.max(1, Math.round(1 / Math.max(0.12, Math.cos(lat))))
    for (let i = 0; i < linha.length * 4; i++) {
        if (i % passo || !(parseInt(linha[i >> 2], 16) & (8 >> (i & 3)))) continue
        const lon = ((-180 + (i + 0.5) * 2.5) * Math.PI) / 180
        pontos.push(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon))
    }
})

interface Foto { image?: { src?: string; alt?: string }; album: string; date: string; caption: string; credit: string }
interface Props { photos: Foto[]; spin: number; scroll: number; background: string; style?: React.CSSProperties }

function Visor({ lista, i, set, fechar }: { lista: Foto[]; i: number; set: (n: number) => void; fechar: () => void }) {
    const f = lista[i], ref = React.useRef<HTMLButtonElement>(null)
    const doAlbum = lista.map((x, k) => ({ x, k })).filter((q) => q.x.album === f.album), pos = doAlbum.findIndex((q) => q.k === i)
    const ir = (d: number) => set(doAlbum[(pos + d + doAlbum.length) % doAlbum.length].k)
    React.useEffect(() => {
        const foco = document.activeElement as HTMLElement | null, o = document.documentElement.style.overflow
        document.documentElement.style.overflow = "hidden"; ref.current?.focus({ preventScroll: true })
        return () => { document.documentElement.style.overflow = o; foco?.focus?.({ preventScroll: true }) }
    }, [])
    React.useEffect(() => {
        const k = (e: KeyboardEvent) => { if (e.key === "Escape") fechar(); if (e.key === "ArrowRight") ir(1); if (e.key === "ArrowLeft") ir(-1) }
        window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k)
    })
    const b: React.CSSProperties = { width: 48, height: 48, borderRadius: 999, border: "1px solid rgba(244,239,227,.5)", background: "rgba(23,51,35,.6)", color: "#F4EFE3", font: `400 20px ${SANS}`, cursor: "pointer", flex: "none" }
    return createPortal(
        <div role="dialog" aria-modal="true" aria-label={`Álbum ${f.album}`} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(8,18,12,.93)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, padding: 20, boxSizing: "border-box" }} onClick={(e) => { if (e.target === e.currentTarget) fechar() }}>
            <style>{`@keyframes ladaFoto{from{transform:scale(.9);opacity:0}}`}</style>
            {f.image?.src && <img key={i} src={f.image.src} alt={f.image.alt || f.caption} style={{ maxWidth: "min(1100px, 100%)", maxHeight: "calc(100vh - 220px)", objectFit: "contain", display: "block", animation: "ladaFoto .45s cubic-bezier(.2,.8,.2,1)" }} />}
            <div style={{ width: "min(1100px, 100%)", display: "flex", gap: 16, alignItems: "center", color: "#F4EFE3" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ font: `600 26px/1.15 ${SERIF}` }}>{f.album}</div>
                    <div style={{ font: `400 15px/1.5 ${SANS}`, color: "rgba(244,239,227,.82)", marginTop: 4 }}>{[f.caption, f.date, f.credit && `Foto: ${f.credit}`].filter(Boolean).join(" · ")}</div>
                </div>
                {doAlbum.length > 1 && <><button style={b} aria-label="Foto anterior" onClick={() => ir(-1)}>←</button><button style={b} aria-label="Próxima foto" onClick={() => ir(1)}>→</button></>}
            </div>
            <button ref={ref} aria-label="Fechar álbum" onClick={fechar} style={{ ...b, position: "absolute", top: 18, right: 18 }}>×</button>
        </div>, document.body)
}

/**
 * Globo de fotos
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function GloboFotos({ photos = [], spin = 1, scroll = 1, background = "#10261a", style }: Props) {
    const raiz = React.useRef<HTMLDivElement>(null), tela = React.useRef<HTMLCanvasElement>(null), cartoes = React.useRef<(HTMLButtonElement | null)[]>([])
    const [aberta, setAberta] = React.useState<number | null>(null)
    const pausa = React.useRef(false); pausa.current = aberta !== null
    const est = React.useRef({ ry: 0.85, rx: 0.2, vy: 0, vx: 0, drag: false, moved: 0, hover: -1, alvo: null as null | [number, number], sy: 0 })
    const parado = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    const albuns = React.useMemo(() => [...new Set(photos.map((p) => p.album))], [photos])
    const pos = React.useMemo(() => photos.map((_, i) => {
        const n = photos.length, y = n < 2 ? 0 : (1 - ((i + 0.5) / n) * 2) * 0.82, a = i * 2.399963, r = Math.sqrt(1 - y * y)
        return [Math.cos(a) * r, y, Math.sin(a) * r]
    }), [photos.length])

    React.useEffect(() => {
        const el = raiz.current, cv = tela.current; if (!el || !cv) return
        const g = cv.getContext("2d")!, s = est.current
        const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        let raf = 0, vis = true, last = 0, W = 0, H = 0, R = 0, dpr = 1, tempo = 0
        const fit = () => { W = el.clientWidth || 1000; H = el.clientHeight || 700; dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; R = Math.min(W * (W < 700 ? 0.34 : 0.3), H * 0.335) }
        const draw = () => {
            const cy = Math.cos(s.ry), sy = Math.sin(s.ry), cx = Math.cos(s.rx), sx = Math.sin(s.rx), X0 = W / 2, Y0 = H / 2
            const rot = (x: number, y: number, z: number) => { const a = x * cy + z * sy, b = -x * sy + z * cy; return [a, y * cx - b * sx, y * sx + b * cx] }
            g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H)
            const gr = g.createRadialGradient(X0 - R * 0.4, Y0 - R * 0.5, R * 0.1, X0, Y0, R); gr.addColorStop(0, "#2f5a3d"); gr.addColorStop(0.65, "#1d3f2b"); gr.addColorStop(1, "#142f20")
            g.fillStyle = gr; g.beginPath(); g.arc(X0, Y0, R, 0, 7); g.fill()
            g.strokeStyle = "rgba(191,155,94,.75)"; g.lineWidth = 1.2; g.stroke()
            g.strokeStyle = "rgba(191,155,94,.22)"; g.beginPath(); g.arc(X0, Y0, R * 1.07, 0, 7); g.stroke()
            // meridianos e paralelos
            g.strokeStyle = "rgba(168,203,140,.14)"; g.lineWidth = 1
            for (let m = 0; m < 12; m++) { g.beginPath(); let on = false; for (let q = -18; q <= 18; q++) { const la = (q / 18) * 1.5708, lo = (m / 12) * 6.2832, p = rot(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)); if (p[2] > 0) { g[on ? "lineTo" : "moveTo"](X0 + p[0] * R, Y0 - p[1] * R); on = true } else on = false } g.stroke() }
            for (let m = -2; m <= 2; m++) { g.beginPath(); let on = false; for (let q = 0; q <= 60; q++) { const la = (m / 6) * Math.PI, lo = (q / 60) * 6.2832, p = rot(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)); if (p[2] > 0) { g[on ? "lineTo" : "moveTo"](X0 + p[0] * R, Y0 - p[1] * R); on = true } else on = false } g.stroke() }
            // terra
            const d = Math.max(1.1, R * 0.0125)
            for (let i = 0; i < pontos.length; i += 3) {
                const p = rot(pontos[i], pontos[i + 1], pontos[i + 2]); if (p[2] < 0.02) continue
                g.globalAlpha = 0.28 + p[2] * 0.72; g.fillStyle = i % 21 === 0 ? "#E3C78F" : "#A8CB8C"
                const q = d * (0.55 + p[2] * 0.5); g.beginPath(); g.arc(X0 + p[0] * R, Y0 - p[1] * R, q, 0, 7); g.fill()
            }
            g.globalAlpha = 1
            // fotos em órbita
            const O = R * (W < 700 ? 1.32 : 1.42), tw = R * (W < 700 ? 0.46 : 0.5)
            pos.forEach((v, i) => {
                const b = cartoes.current[i]; if (!b) return
                const p = rot(v[0], v[1], v[2]), k = 1 / (1 - p[2] * 0.26), x = X0 + p[0] * O * k, y = Y0 - p[1] * O * k, f = (p[2] + 1) / 2, on = s.hover === i
                if (p[2] > -0.1) { g.strokeStyle = `rgba(227,199,143,${0.08 + f * 0.42})`; g.lineWidth = 1; g.beginPath(); g.moveTo(X0 + p[0] * R, Y0 - p[1] * R); g.lineTo(x, y); g.stroke(); g.fillStyle = "#E3C78F"; g.beginPath(); g.arc(X0 + p[0] * R, Y0 - p[1] * R, 2.4, 0, 7); g.fill() }
                const sc = (0.5 + f * 0.62) * (on ? 1.14 : 1)
                b.style.width = `${tw}px`; b.style.height = `${tw * 0.76}px`
                b.style.transform = `translate3d(${x - tw / 2}px,${y - tw * 0.38}px,0) scale(${sc.toFixed(3)}) rotateY(${(p[0] * 38).toFixed(1)}deg)`
                b.style.zIndex = String(Math.round(f * 100) + (p[2] > -0.15 ? 10 : 0) + (on ? 200 : 0)); b.style.opacity = String(p[2] < -0.15 ? 0.16 + f * 0.5 : Math.min(1, 0.5 + f * 0.6)); b.style.pointerEvents = p[2] < -0.2 ? "none" : "auto"
            })
            cv.style.zIndex = "5"
        }
        fit(); draw()
        const ro = new ResizeObserver(() => { fit(); draw() }); ro.observe(el)
        if (parado) return () => ro.disconnect()
        const loop = (t: number) => {
            raf = 0; if (!vis || document.hidden) return
            const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t; tempo += dt
            if (s.alvo) { let a = s.alvo[0] - s.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); s.ry += a * (1 - Math.exp(-5 * dt)); s.rx += (s.alvo[1] - s.rx) * (1 - Math.exp(-5 * dt)); if (Math.abs(a) < 0.01) s.alvo = null }
            else if (!s.drag) { s.ry += (s.vy + (calmo || s.hover >= 0 || pausa.current ? 0 : 0.11 * spin)) * dt; s.rx += s.vx * dt; s.vy *= Math.exp(-1.7 * dt); s.vx *= Math.exp(-3 * dt); s.rx += (0.2 - s.rx) * (1 - Math.exp(-0.5 * dt)) }
            s.rx = Math.max(-1, Math.min(1, s.rx)); draw(); raf = requestAnimationFrame(loop)
        }
        const go = () => { if (!raf && vis && !document.hidden) { last = 0; raf = requestAnimationFrame(loop) } }
        const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; s.sy = window.scrollY; go() }, { rootMargin: "60px" }); io.observe(el)
        // a rolagem da página gira o planeta
        const sc = () => { const d = window.scrollY - s.sy; s.sy = window.scrollY; if (vis && !calmo) { s.vy = Math.max(-3.2, Math.min(3.2, s.vy + d * 0.0052 * scroll)) } }
        let px = 0, py = 0
        const dn = (e: PointerEvent) => { s.drag = true; s.moved = 0; s.alvo = null; px = e.clientX; py = e.clientY; s.vy = s.vx = 0 }
        const mv = (e: PointerEvent) => {
            if (!s.drag) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; s.moved += Math.abs(dx) + Math.abs(dy)
            s.ry += dx / R / 1.1; s.vy = (dx / R) * 42; if (e.pointerType === "mouse") { s.rx += dy / R / 1.1; s.vx = (dy / R) * 30 }
        }
        const up = () => { s.drag = false }
        el.addEventListener("pointerdown", dn); window.addEventListener("pointermove", mv, { passive: true }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); window.addEventListener("scroll", sc, { passive: true }); document.addEventListener("visibilitychange", go)
        go()
        return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener("pointerdown", dn); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); window.removeEventListener("scroll", sc); document.removeEventListener("visibilitychange", go) }
    }, [pos, spin, scroll, parado])

    const centrar = (i: number) => { const v = pos[i]; est.current.alvo = [-Math.atan2(v[0], v[2]), Math.max(-0.8, Math.min(0.8, Math.asin(v[1])))]; est.current.vy = 0 }
    return (
        <div ref={raiz} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", touchAction: "pan-y", cursor: "grab", userSelect: "none", WebkitUserSelect: "none", perspective: 1200, background, ...style }}>
            <style>{`.lada-foto:focus-visible,.lada-alb:focus-visible{outline:2px solid #E3C78F;outline-offset:3px}.lada-albs::-webkit-scrollbar{display:none}`}</style>
            <canvas ref={tela} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 5 }} />
            {photos.map((p, i) => (
                <button key={i} ref={(n) => { cartoes.current[i] = n }} className="lada-foto" aria-label={`Abrir foto: ${p.album}. ${p.caption}`}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") est.current.hover = i }} onPointerLeave={() => { est.current.hover = -1 }}
                    onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) centrar(i) }} onClick={() => { if (est.current.moved < 8) setAberta(i) }}
                    style={{ position: "absolute", left: 0, top: 0, padding: 0, border: "1px solid rgba(227,199,143,.7)", borderRadius: 3, overflow: "hidden", cursor: "pointer", background: "#2C4934", willChange: "transform" }}>
                    {p.image?.src && <img src={p.image.src} alt="" draggable={false} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }} />}
                </button>
            ))}
            {albuns.length > 1 && <div className="lada-albs" style={{ position: "absolute", left: 0, right: 0, bottom: 14, zIndex: 400, display: "flex", gap: 8, padding: "6px 20px", overflowX: "auto", scrollbarWidth: "none" }}>
                <span style={{ flex: 1 }} />
                {albuns.map((a) => <button key={a} className="lada-alb" onPointerDown={(e) => e.stopPropagation()} onClick={() => centrar(photos.findIndex((p) => p.album === a))} style={{ flex: "none", font: `500 15px ${SANS}`, color: "#F4EFE3", background: "rgba(16,38,26,.78)", border: "1px solid rgba(244,239,227,.32)", borderRadius: 999, padding: "10px 18px", cursor: "pointer" }}>{a}</button>)}
                <span style={{ flex: 1 }} />
            </div>}
            {aberta !== null && typeof document !== "undefined" && <Visor lista={photos} i={aberta} set={setAberta} fechar={() => setAberta(null)} />}
        </div>
    )
}

addPropertyControls(GloboFotos, {
    photos: {
        type: ControlType.Array, title: "Fotos", maxCount: 40,
        control: {
            type: ControlType.Object,
            controls: {
                image: { type: ControlType.ResponsiveImage, title: "Foto" },
                album: { type: ControlType.String, title: "Álbum", defaultValue: "Congresso LADA" },
                date: { type: ControlType.String, title: "Data", defaultValue: "[data]" },
                caption: { type: ControlType.String, title: "Legenda", defaultValue: "[legenda]" },
                credit: { type: ControlType.String, title: "Crédito", defaultValue: "" },
            },
        },
    },
    spin: { type: ControlType.Number, title: "Giro", defaultValue: 1, min: 0, max: 4, step: 0.25 },
    scroll: { type: ControlType.Number, title: "Rolagem", defaultValue: 1, min: 0, max: 3, step: 0.25 },
    background: { type: ControlType.Color, title: "Fundo", defaultValue: "#10261a" },
})
