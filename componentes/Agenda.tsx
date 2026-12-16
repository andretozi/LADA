// Agenda: o ano como os anéis de uma árvore. 365 marcas giram em volta do tronco; cada atividade é um broto.
// Arraste o disco para viajar pelas datas: ele encaixa sozinho quando passa por uma atividade.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const TIPOS = ["Encontro", "Congresso", "Chamada", "Processo seletivo", "Outro"]
const COR: Record<string, string> = { Encontro: "#B5D69A", Congresso: "#F2D596", Chamada: "#F5B79B", "Processo seletivo": "#A9DAD2", Outro: "#E9E2D0" }
const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]
const SEM = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"]
const ESTACAO = ["#F2D596", "#F2D596", "#F5B79B", "#F5B79B", "#F5B79B", "#A9DAD2", "#A9DAD2", "#A9DAD2", "#B5D69A", "#B5D69A", "#B5D69A", "#F2D596"]
interface Ativ { title: string; kind: string; date: string; time: string; place: string }
interface Props { events: Ativ[]; titulo: string; vazio: string; startMonth?: string; style?: React.CSSProperties }
type E = Ativ & { y: number; m: number; d: number; n: number }
const DIA = 864e5, VOLTA = 365.2425
const dia = (n: number) => { const d = new Date(Math.round(n) * DIA); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), s: d.getUTCDay() } }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

function ics(a: E) {
    const d = `${a.y}${String(a.m + 1).padStart(2, "0")}${String(a.d).padStart(2, "0")}`, h = /^(\d{1,2})\s*[h:]\s*(\d{2})?/.exec(a.time || ""), esc = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n")
    let q: string[]
    if (h) { const hh = +h[1], mm = h[2] || "00", f = new Date(Date.UTC(a.y, a.m, a.d, hh + 2)); q = [`DTSTART;TZID=America/Sao_Paulo:${d}T${String(hh).padStart(2, "0")}${mm}00`, `DTEND;TZID=America/Sao_Paulo:${f.toISOString().slice(0, 10).replace(/-/g, "")}T${String(f.getUTCHours()).padStart(2, "0")}${mm}00`] }
    else q = [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${new Date(Date.UTC(a.y, a.m, a.d + 1)).toISOString().slice(0, 10).replace(/-/g, "")}`]
    const txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LADA PUC-SP//Agenda//PT", "BEGIN:VEVENT", `UID:${d}-${encodeURIComponent(a.title)}@lada`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, ...q, `SUMMARY:${esc(a.title)}`, `LOCATION:${esc(a.place || "")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n")
    const u = URL.createObjectURL(new Blob([txt], { type: "text/calendar;charset=utf-8" })), l = document.createElement("a")
    l.href = u; l.download = "atividade-lada.ics"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500)
}


/**
 * Agenda
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Agenda({ events = [], titulo = "Calendário de atividades", vazio = "Nenhuma atividade neste dia.", startMonth, style }: Props) {
    const estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    const lista: E[] = React.useMemo(() => events.filter((e) => e.date).map((e) => { const d = new Date(e.date), y = d.getUTCFullYear(), m = d.getUTCMonth(), dd = d.getUTCDate(); return { ...e, y, m, d: dd, n: Math.round(Date.UTC(y, m, dd) / DIA) } }).sort((a, b) => a.n - b.n), [JSON.stringify(events)])
    const hoje = React.useMemo(() => { const h = new Date(); return Math.round(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) / DIA) }, [])
    const ini = React.useMemo(() => { if (startMonth) return Math.round(new Date(startMonth).getTime() / DIA); return (lista.find((e) => e.n >= hoje) || lista[lista.length - 1])?.n ?? hoje }, [lista, hoje, startMonth])
    const raiz = React.useRef<HTMLDivElement>(null), cv = React.useRef<HTMLCanvasElement>(null), st = React.useRef<any>({ D: ini, v: 0, alvo: null, arr: false, px: -1e4, py: -1e4 })
    const [n, setN] = React.useState(ini), [larg, setLarg] = React.useState(1200)
    const aqui = lista.filter((e) => e.n === n), e = aqui[0], data = dia(n), cel = larg < 760
    const vai = (k: number) => { st.current.alvo = k; st.current.v = 0; st.current.pede?.() }
    const passo = (d: number) => { const o = d > 0 ? lista.find((x) => x.n > n) : [...lista].reverse().find((x) => x.n < n); if (o) vai(o.n) }
    React.useEffect(() => { st.current.D = ini; setN(ini); st.current.pede?.() }, [ini])
    React.useEffect(() => {
        const c = cv.current, r0 = raiz.current; if (!c || !r0) return
        const g = c.getContext("2d")!, S = st.current; let raf = 0, W = 0, H = 0, dpr = 1, vis = estatico, vivo = true, ant = 0, t = 0, ult = S.D | 0, entrou = estatico, sx = 0, sy = 0, forca = 0
        if (!estatico) S.D = ini - 118
        const med = () => { W = c.clientWidth; H = c.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); setLarg(r0.offsetWidth) }
        const geo = () => { const m = r0.offsetWidth < 760; return m ? { x: W / 2, y: W * 0.47, R: W * 0.54, a: Math.PI / 2, m } : { x: W * 0.565, y: H * 0.5, R: Math.min(W * 0.48, H * 0.57), a: Math.PI, m } }
        // anéis: cada um com seu relevo próprio, como no corte de um tronco
        const ruido = Array.from({ length: 44 }, (_, i) => { let s = i * 12.9898 + 4.1; const q = () => { s = Math.sin(s) * 43758.5453; return s - Math.floor(s) }; return [q() * 6.28, q() * 6.28, q() * 6.28, 0.4 + q() * 0.9, q()] })
        const pinta = () => {
            const { x, y, R, a, m } = geo(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const giro = (-S.D / VOLTA) * Math.PI * 2
            const luz = g.createRadialGradient(x, y, 0, x, y, R * 1.02); luz.addColorStop(0, "rgba(255,206,140,.34)"); luz.addColorStop(0.34, "rgba(240,170,104,.15)"); luz.addColorStop(0.75, "rgba(220,130,90,.05)"); luz.addColorStop(1, "rgba(220,130,90,0)"); g.fillStyle = luz; g.beginPath(); g.arc(x, y, R * 1.02, 0, 7); g.fill()
            g.lineJoin = "round"
            for (let i = 0; i < 44; i++) {
                const q = ruido[i], k = (i + 1) / 44, base = R * (0.045 + 0.565 * Math.pow(k, 0.93)), amp = R * 0.0135 * q[3] * (0.5 + k); g.beginPath()
                for (let j = 0; j <= 132; j++) {
                    const an = (j / 132) * Math.PI * 2; let r = base + amp * (Math.sin(an * 2 + 0.7 + i * 0.05) * 1.3 + Math.sin(an * 3 + 2.1 + i * 0.07) * 0.9 + Math.sin(an * 7 + q[0]) * 0.16 + Math.sin(an * 11 + q[1]) * 0.1) + Math.sin(t * 0.5 + i * 0.3) * R * 0.0016
                    const b = an + giro, cx = Math.cos(b), sn = Math.sin(b); if (forca > 0.01) { const dx = x + cx * r - sx, dy = y + sn * r - sy, d2 = dx * dx + dy * dy, f = Math.exp(-d2 / (R * R * 0.032)) * forca; r += Math.sin(Math.sqrt(d2) * 0.07 - t * 4.2) * R * 0.02 * f }
                    j ? g.lineTo(x + cx * r, y + sn * r) : g.moveTo(x + cx * r, y + sn * r)
                }
                g.strokeStyle = `rgba(255,${220 - k * 18},${176 - k * 14},${(0.16 + 0.42 * q[4] * q[4] + (i % 9 === 0 ? 0.2 : 0)) * (1 - k * 0.25)})`; g.lineWidth = 0.6 + q[4] * 1.1 + (i % 9 === 0 ? 0.5 : 0); g.stroke()
            }
            // 365 dias
            const D0 = Math.floor(S.D - VOLTA / 2) + 1, mapa = new Map<number, E>(); lista.forEach((q) => mapa.set(q.n, q)); const pos = (d: number) => a + ((d - S.D) / VOLTA) * Math.PI * 2 * (m ? -1 : -1)
            g.lineCap = "round"; g.textAlign = "center"; g.textBaseline = "middle"
            for (let d = D0; d < D0 + 365; d++) {
                const q = dia(d), b = pos(d), c1 = Math.cos(b), s1 = Math.sin(b), perto = Math.max(0, 1 - Math.abs(d - S.D) / 9), r1 = R * 0.752, r2 = r1 + R * ((q.d === 1 ? 0.05 : q.s === 0 ? 0.027 : 0.016) + perto * perto * 0.03)
                g.strokeStyle = q.d === 1 ? "rgba(255,243,222,.9)" : `rgba(255,236,208,${0.34 + perto * 0.6})`; g.lineWidth = q.d === 1 ? 1.4 : 0.9 + perto * 0.6; g.beginPath(); g.moveTo(x + c1 * r1, y + s1 * r1); g.lineTo(x + c1 * r2, y + s1 * r2); g.stroke()
                if (d === hoje) { g.fillStyle = "#FFF3DE"; g.beginPath(); g.arc(x + c1 * R * 0.728, y + s1 * R * 0.728, 2.6, 0, 7); g.fill() }
                if (q.d === 15) { const f = Math.max(11, R * 0.041); g.save(); g.translate(x + c1 * R * 0.682, y + s1 * R * 0.682); let rot = b + Math.PI / 2; const u = Math.sin(b) > 0.02; if (u) rot += Math.PI; g.rotate(rot); g.font = `500 ${f}px ${SERIF}`; g.fillStyle = ESTACAO[q.m]; g.globalAlpha = 0.62 + 0.38 * Math.max(0, 1 - Math.abs(d - S.D) / 30); g.fillText(MES[q.m], 0, 0); g.restore() }
                const v = mapa.get(d); if (v) broto(x, y, R, b, v, Math.max(0, 1 - Math.abs(d - S.D) / 4))
            }
            // agulha
            const nx = Math.cos(a), ny = Math.sin(a); g.strokeStyle = "rgba(255,243,222,.85)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x + nx * R * 1.0, y + ny * R * 1.0); g.lineTo(x + nx * (R * 1.0 + (m ? R * 0.1 : R * 0.1)), y + ny * (R * 1.0 + R * 0.1)); if (!m) g.stroke(); else g.stroke()
            g.font = `500 ${Math.max(20, R * 0.11)}px ${SERIF}`; g.fillStyle = "#FFF3DE"; g.fillText(String(dia(S.D).y), x, y + R * 0.004)
        }
        const broto = (x: number, y: number, R: number, b: number, v: E, f: number) => {
            const L = R * (0.12 + 0.035 * f), c1 = Math.cos(b), s1 = Math.sin(b), w = Math.sin(t * 1.3 + v.n) * 0.07, r1 = R * 0.79, ex = x + c1 * (r1 + L) - s1 * w * L, ey = y + s1 * (r1 + L) + c1 * w * L, cor = COR[v.kind] || COR.Outro, T = R * (0.034 + 0.016 * f)
            g.strokeStyle = cor; g.lineWidth = 1.2 + f; g.beginPath(); g.moveTo(x + c1 * r1, y + s1 * r1); g.quadraticCurveTo(x + c1 * (r1 + L * 0.5) + s1 * L * 0.12, y + s1 * (r1 + L * 0.5) - c1 * L * 0.12, ex, ey); g.stroke()
            for (const [lado, e2, rr] of [[1, 1, 0.5], [-1, 0.82, -0.7]] as any) { g.save(); g.translate(ex, ey); g.rotate(b + rr + w * 2 * lado); g.scale(e2, e2); g.fillStyle = cor; g.globalAlpha = 0.82 + 0.18 * f; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(T * 1.1, -T * 1.05, T * 2.5, 0); g.quadraticCurveTo(T * 1.1, T * 1.05, 0, 0); g.fill(); g.globalAlpha = 0.35; g.strokeStyle = "#3a1512"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(T * 0.2, 0); g.lineTo(T * 2.1, 0); g.stroke(); g.restore() }
        }
        const laco = (q: number) => {
            raf = 0; if (!vivo || !vis) return; const dt = Math.min(0.05, (q - ant) / 1000 || 0.016); ant = q; t += dt
            if (!S.arr) {
                if (S.alvo != null) { const d = S.alvo - S.D; S.v += (d * 34 - S.v * 10.4) * dt; S.D += S.v * dt; if (Math.abs(d) < 0.02 && Math.abs(S.v) < 0.1) { S.D = S.alvo; S.alvo = null; S.v = 0 } }
                else if (Math.abs(S.v) > 0.4) { S.D += S.v * dt; S.v *= Math.exp(-1.7 * dt); if (Math.abs(S.v) < 26) { const p = S.D + S.v * 0.35, o = lista.reduce((m: E | null, z) => (Math.abs(z.n - p) < Math.abs((m?.n ?? 1e9) - p) ? z : m), null); S.alvo = o && Math.abs(o.n - p) < 11 ? o.n : Math.round(p) } }
            }
            forca += ((S.px > -1e3 ? 1 : 0) - forca) * (1 - Math.exp(-4 * dt)); sx += (S.px - sx) * (S.px > -1e3 ? 0.2 : 0); sy += (S.py - sy) * (S.px > -1e3 ? 0.2 : 0)
            const k = Math.round(S.D); if (k !== ult) { ult = k; setN(k) } pinta(); pede()
        }
        const pede = () => { if (!raf && vivo && vis && !estatico) raf = requestAnimationFrame(laco) }; S.pede = () => { if (estatico) { S.D = S.alvo ?? S.D; pinta() } else pede() }
        const ro = new ResizeObserver(() => { med(); pinta() }); ro.observe(c)
        const io = new IntersectionObserver((z) => { vis = z[0].isIntersecting; if (vis) { ant = performance.now(); pede(); if (!entrou && z[0].intersectionRatio > 0.35) { entrou = true; S.alvo = ini } } }, { threshold: [0, 0.35, 0.6] }); if (!estatico) io.observe(c)
        const ang = (z: PointerEvent) => { const b = c.getBoundingClientRect(), q = geo(); return Math.atan2(z.clientY - b.top - q.y, z.clientX - b.left - q.x) }
        let la = 0, lt = 0, andou = 0
        const dn = (z: PointerEvent) => { const b = c.getBoundingClientRect(), q = geo(); if (Math.hypot(z.clientX - b.left - q.x, z.clientY - b.top - q.y) > q.R * 1.06) return; S.arr = true; S.alvo = null; S.v = 0; la = ang(z); lt = performance.now(); andou = 0; c.setPointerCapture(z.pointerId); c.style.cursor = "grabbing"; pede() }
        const mv = (z: PointerEvent) => { const b = c.getBoundingClientRect(); S.px = z.clientX - b.left; S.py = z.clientY - b.top; if (!S.arr) return; const q = ang(z); let d = q - la; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; la = q; const dd = (d / (Math.PI * 2)) * VOLTA, agora = performance.now(), dt = Math.max(8, agora - lt) / 1000; lt = agora; S.D += dd; S.v += (clamp(dd / dt, -900, 900) - S.v) * 0.45; andou += Math.abs(dd) }
        const up = (z: PointerEvent) => { if (!S.arr) return; S.arr = false; c.style.cursor = "grab"; if (andou < 1.2) { const q = geo(); let d = q.a - ang(z); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const p = S.D + (d / (Math.PI * 2)) * VOLTA, o = lista.find((w) => Math.abs(w.n - p) < 6); S.alvo = o ? o.n : Math.round(p) } else if (performance.now() - lt > 90) S.v = 0.5; if (Math.abs(S.v) <= 0.4 && S.alvo == null) S.v = 0.5; pede() }
        const sai = () => { S.px = S.py = -1e4 }
        c.addEventListener("pointerdown", dn); c.addEventListener("pointermove", mv); c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up); c.addEventListener("pointerleave", sai); (document as any).fonts?.ready?.then(() => vivo && pinta()); med(); pinta()
        return () => { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); c.removeEventListener("pointerdown", dn); c.removeEventListener("pointermove", mv); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up); c.removeEventListener("pointerleave", sai) }
    }, [lista, ini, hoje, estatico])
    const tecla = (z: React.KeyboardEvent) => { const m: Record<string, () => void> = { ArrowRight: () => passo(1), ArrowDown: () => passo(1), ArrowLeft: () => passo(-1), ArrowUp: () => passo(-1) }; if (m[z.key]) { z.preventDefault(); m[z.key]() } }
    const prox = lista.filter((x) => x.n > n).slice(0, 3), cor = e ? COR[e.kind] || COR.Outro : "rgba(255,243,222,.55)"
    const seta = (d: number) => <button type="button" className="lg-seta" aria-label={d > 0 ? "Próxima atividade" : "Atividade anterior"} disabled={d > 0 ? !lista.some((x) => x.n > n) : !lista.some((x) => x.n < n)} onClick={() => passo(d)}><svg width="46" height="18" viewBox="0 0 46 18" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" style={{ transform: d < 0 ? "scaleX(-1)" : undefined }}><path d="M1 9h43M36 1.5 44 9l-8 7.5" /></svg></button>
    return (
        <div ref={raiz} style={{ position: "relative", width: "100%", containerType: "inline-size", color: "#FFF3DE", fontFamily: SANS, ...style } as any}>
            <style>{`.lg{display:grid;grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr);align-items:center;min-height:min(100vh,940px)}.lg-disco{position:relative;width:100%;height:min(94vh,880px);min-height:620px}.lg-disco canvas{position:absolute;top:0;right:0;width:calc(100% + 90px);height:100%;display:block;cursor:grab;touch-action:pan-y;outline:none;}.lg-disco canvas:focus-visible{outline:1px solid rgba(242,213,150,.6);outline-offset:-12px}.lg-data{display:flex;align-items:flex-end;gap:clamp(14px,1.8vw,30px);font-variant-numeric:lining-nums tabular-nums}.lg-num{font:500 clamp(130px,17.5vw,290px)/.74 ${SERIF};letter-spacing:-.045em;min-width:1.02em;font-variant-numeric:lining-nums}.lg-mes{font:500 clamp(30px,3.3vw,54px)/1 ${SERIF};padding-bottom:.02em}.lg-sem{font:400 18px/1.3 ${SANS};opacity:.82;margin-top:8px}.lg-ev{margin-top:clamp(28px,3.4vw,50px);min-height:172px;max-width:min(440px,80%)}.lg-ev h3{font:500 clamp(27px,2.5vw,38px)/1.1 ${SERIF};margin:10px 0 10px;text-wrap:balance}.lg-ev p{font:400 18px/1.5 ${SANS};margin:0;opacity:.88}.lg-acoes{display:flex;align-items:center;gap:30px;margin-top:26px;flex-wrap:wrap}.lg-salva,.lg-seta,.lg-prox button{background:none;border:0;padding:0;color:inherit;cursor:pointer;font:inherit}.lg-salva{font:500 17px/1 ${SANS};padding:12px 0;background:linear-gradient(currentColor,currentColor) 0 100%/100% 1px no-repeat;transition:background-size .5s cubic-bezier(.2,.8,.2,1)}.lg-salva:hover{background-size:0 1px;background-position:100% 100%}.lg-seta{padding:13px 4px;transition:transform .35s,opacity .3s}.lg-seta:hover{transform:translateX(5px)}.lg-seta:first-of-type:hover{transform:translateX(-5px)}.lg-seta:disabled{opacity:.25;cursor:default;transform:none!important}.lg-prox{list-style:none;min-height:160px;margin:clamp(26px,3vw,46px) 0 0;padding:0;max-width:480px}.lg-prox li{border-top:1px solid rgba(255,236,208,.2)}.lg-prox button{display:grid;grid-template-columns:74px 1fr;gap:12px;width:100%;text-align:left;padding:13px 0;font:400 17px/1.35 ${SANS};opacity:.8;transition:opacity .25s,padding .35s}.lg-prox button:hover{opacity:1;padding-left:10px}.lg-prox b{font-weight:500}.lg button:focus-visible{outline:2px solid #F2D596;outline-offset:4px}.lg-tit{font:500 clamp(24px,2vw,30px)/1.1 ${SERIF};margin:0 0 clamp(30px,5vh,64px);opacity:.92}@keyframes lgv{from{opacity:0;transform:translateY(12px)}}.lg-v{animation:lgv .6s cubic-bezier(.2,.8,.2,1)}@container (max-width:759px){.lg{display:flex;flex-direction:column;align-items:stretch;min-height:0}.lg-tit{margin-bottom:22px;font-size:34px}.lg-prox{min-height:0}.lg-disco canvas{width:100%}.lg-disco{order:-1;height:auto;min-height:0;aspect-ratio:1/1.06;width:100%;max-width:600px;margin:0 auto}.lg-cab{order:-2}.lg>div:not(.lg-disco){width:100%;max-width:480px;margin:0 auto}.lg-data{justify-content:center;margin-top:6px}.lg-num{min-width:0;font-size:150px}.lg-ev{min-height:0;margin-top:26px;max-width:none}}`}</style>
            <div className="lg">
                {cel && <h2 className="lg-tit lg-cab">{titulo}</h2>}
                <div>
                    {!cel && <h2 className="lg-tit">{titulo}</h2>}
                    <div className="lg-data"><div className="lg-num">{String(data.d).padStart(2, "0")}</div><div><div className="lg-mes">{MES[data.m]}</div><div className="lg-sem">{SEM[data.s]}, {data.y}</div></div></div>
                    <div className="lg-ev" aria-live="polite">
                        {e ? <div key={e.n + e.title} className="lg-v"><div style={{ font: `500 17px/1 ${SANS}`, color: cor }}>{e.kind}</div><h3>{e.title}</h3><p>{[e.time, e.place].filter(Boolean).join(", ")}</p>{aqui.slice(1).map((o) => <p key={o.title} style={{ marginTop: 10 }}>{o.title}{o.time ? `, ${o.time}` : ""}</p>)}</div>
                            : <p className="lg-v" style={{ opacity: 0.7 }}>{vazio}</p>}
                        <div className="lg-acoes">{e && <button type="button" className="lg-salva" onClick={() => ics(e)}>Salvar na agenda</button>}<span style={{ display: "inline-flex", gap: 20 }}>{seta(-1)}{seta(1)}</span></div>
                    </div>
                    {<ul className="lg-prox">{prox.map((o) => <li key={o.n + o.title}><button type="button" onClick={() => vai(o.n)}><span style={{ color: COR[o.kind] || COR.Outro, fontVariantNumeric: "lining-nums tabular-nums" }}>{String(o.d).padStart(2, "0")} {MES[o.m].slice(0, 3)}</span><span>{o.title}</span></button></li>)}</ul>}
                </div>
                <div className="lg-disco" data-sem-iguana=""><canvas ref={cv} data-aneis="" tabIndex={0} role="img" aria-label="Disco do ano com as atividades da Liga. Use as setas para passar de uma atividade à outra, ou arraste para girar." onKeyDown={tecla} /></div>
            </div>
        </div>
    )
}
Agenda.displayName = "Agenda"
const at = (date: string, kind: string, title: string, time: string, place: string) => ({ date, kind, title, time, place })
addPropertyControls(Agenda, {
    events: {
        type: ControlType.Array, title: "Atividades",
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Título", defaultValue: "Encontro LADA: [tema]" },
                kind: { type: ControlType.Enum, title: "Tipo", options: TIPOS, defaultValue: "Encontro" },
                date: { type: ControlType.Date, title: "Data", defaultValue: "2027-03-08T00:00:00.000Z" },
                time: { type: ControlType.String, title: "Horário", defaultValue: "", placeholder: "19h00" },
                place: { type: ControlType.String, title: "Local", defaultValue: "PUC-SP, [sala]" },
            },
        },
        defaultValue: [
            at("2027-03-08T00:00:00.000Z", "Encontro", "Encontro/Debate LADA: [tema]", "[horário]", "PUC-SP, [sala]"), at("2027-03-12T00:00:00.000Z", "Processo seletivo", "Inscrições para novos membros", "", "[período]"),
            at("2027-03-22T00:00:00.000Z", "Encontro", "Encontro/Debate LADA: [tema]", "[horário]", "PUC-SP, [sala]"), at("2027-03-26T00:00:00.000Z", "Chamada", "Revista LADA: prazo para envio de artigos", "", "Submissões pelo formulário do site"),
            at("2027-04-15T00:00:00.000Z", "Congresso", "Congresso LADA [edição]", "", "[local]"),
        ],
    },
    titulo: { type: ControlType.String, title: "Título", defaultValue: "Calendário de atividades" },
    vazio: { type: ControlType.String, title: "Dia vazio", defaultValue: "Nenhuma atividade neste dia." },
    startMonth: { type: ControlType.Date, title: "Mês inicial", optional: true },
})
