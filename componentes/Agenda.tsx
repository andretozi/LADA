// Agenda: uma folhinha de parede de verdade (a folha se solta ao trocar o dia), o ano por estações e o mês clicável.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const FOLHINHA = "https://framerusercontent.com/images/YXANJl3Ti6cAFfvxJQJpr9CSIY.webp"
const TIPOS = ["Encontro", "Congresso", "Chamada", "Processo seletivo", "Outro"]
const COR: Record<string, string> = { Encontro: "#A8CB8C", Congresso: "#E3C78F", Chamada: "#E0A48C", "Processo seletivo": "#9CC7C0", Outro: "#D9D3C2" }
const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]
const SEM = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"]
const EST = [{ n: "Verão", m: [0, 1], c: "#E3C78F" }, { n: "Outono", m: [2, 3, 4], c: "#E0A48C" }, { n: "Inverno", m: [5, 6, 7], c: "#9CC7C0" }, { n: "Primavera", m: [8, 9, 10], c: "#A8CB8C" }, { n: "Verão", m: [11], c: "#E3C78F" }]
interface Ativ { title: string; kind: string; date: string; time: string; place: string }
interface Props { events: Ativ[]; startMonth?: string; style?: React.CSSProperties }
type E = Ativ & { y: number; m: number; d: number; s: number; t: number }
const num = (y: number, m: number, d: number) => y * 10000 + (m + 1) * 100 + d

function ics(a: E) {
    const d = `${a.y}${String(a.m + 1).padStart(2, "0")}${String(a.d).padStart(2, "0")}`, h = /^(\d{1,2})\s*[h:]\s*(\d{2})?/.exec(a.time || ""), esc = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n")
    let q: string[]
    if (h) { const hh = +h[1], mm = h[2] || "00", f = new Date(Date.UTC(a.y, a.m, a.d, hh + 2)); q = [`DTSTART;TZID=America/Sao_Paulo:${d}T${String(hh).padStart(2, "0")}${mm}00`, `DTEND;TZID=America/Sao_Paulo:${f.toISOString().slice(0, 10).replace(/-/g, "")}T${String(f.getUTCHours()).padStart(2, "0")}${mm}00`] }
    else q = [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${new Date(Date.UTC(a.y, a.m, a.d + 1)).toISOString().slice(0, 10).replace(/-/g, "")}`]
    const txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LADA PUC-SP//Agenda//PT", "BEGIN:VEVENT", `UID:${d}-${encodeURIComponent(a.title)}@lada`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, ...q, `SUMMARY:${esc(a.title)}`, `LOCATION:${esc(a.place || "")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n")
    const u = URL.createObjectURL(new Blob([txt], { type: "text/calendar;charset=utf-8" })), l = document.createElement("a")
    l.href = u; l.download = "atividade-lada.ics"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500)
}

function Folha({ e }: { e?: E }) {
    if (!e) return <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", padding: "0 12%", font: `500 1.9em/1.25 ${SERIF}`, color: "#3a291a" }}>Novas datas em breve.</div>
    return (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", color: "#2a1d12", padding: "6.5% 9% 9%" }}>
            <div style={{ font: `600 1.75em/1 ${SERIF}`, color: "#6d1923" }}>{MES[e.m][0].toUpperCase() + MES[e.m].slice(1)} <span style={{ fontVariantNumeric: "lining-nums" }}>{e.y}</span></div>
            <div style={{ font: `600 11.6em/.86 ${SERIF}`, fontVariantNumeric: "lining-nums", letterSpacing: "-.03em", margin: ".07em 0 .05em", color: "#173323" }}>{e.d}</div>
            <div style={{ font: `500 1.08em/1 ${SANS}` }}>{SEM[e.s]}</div>
            <div aria-hidden style={{ width: "100%", height: 1, background: "rgba(58,41,26,.28)", margin: "1.15em 0 1em" }} />
            <div style={{ font: `600 1.62em/1.12 ${SERIF}`, textWrap: "balance" } as any}>{e.title}</div>
            <div style={{ font: `400 1.02em/1.42 ${SANS}`, marginTop: ".5em", color: "#4d3a28" }}>{[e.time, e.place].filter(Boolean).join(", ")}</div>
        </div>
    )
}

/**
 * Agenda
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Agenda({ events = [], startMonth, style }: Props) {
    const estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    const ev = React.useMemo<E[]>(() => events.map((e) => { const d = new Date(e.date), y = d.getUTCFullYear(), m = d.getUTCMonth(), dd = d.getUTCDate(); return { ...e, y, m, d: dd, s: d.getUTCDay(), t: num(y, m, dd) } }).filter((e) => e.t).sort((a, b) => a.t - b.t), [events])
    const h = new Date(), hoje = num(h.getFullYear(), h.getMonth(), h.getDate())
    const ini = Math.max(0, ev.findIndex((e) => e.t >= hoje))
    const [i, setI] = React.useState(ini), [ant, setAnt] = React.useState<null | { e?: E; volta: boolean; k: number }>(null)
    const dm = startMonth ? new Date(startMonth) : null
    const [mes, setMes] = React.useState(() => (dm ? { y: dm.getUTCFullYear(), m: dm.getUTCMonth() } : ev[ini] ? { y: ev[ini].y, m: ev[ini].m } : { y: h.getFullYear(), m: h.getMonth() }))
    const ref = React.useRef<HTMLDivElement>(null), [W, setW] = React.useState(1200), k = React.useRef(0)
    React.useLayoutEffect(() => { const e = ref.current; if (!e) return; const m = () => setW(e.offsetWidth || 1200); m(); const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect() }, [])
    const vai = (n: number) => { if (n === i || n < 0 || n >= ev.length) return; k.current++; setAnt({ e: n > i ? ev[i] : ev[n], volta: n < i, k: k.current }); setI(n); setMes({ y: ev[n].y, m: ev[n].m }); const q = k.current; setTimeout(() => setAnt((a) => (a && a.k === q ? null : a)), 900) }
    const muda = (d: number) => setMes(({ y, m }) => { const x = new Date(Date.UTC(y, m + d, 1)); return { y: x.getUTCFullYear(), m: x.getUTCMonth() } })
    const cel = W < 720, med = W < 1080, e = ev[i]
    const doMes = ev.map((x, n) => ({ x, n })).filter(({ x }) => x.y === mes.y && x.m === mes.m)
    const pri = new Date(Date.UTC(mes.y, mes.m, 1)).getUTCDay(), dias = new Date(Date.UTC(mes.y, mes.m + 1, 0)).getUTCDate(), cel7 = Array.from({ length: Math.ceil((pri + dias) / 7) * 7 }, (_, n) => { const d = n - pri + 1; return d > 0 && d <= dias ? d : 0 })
    const prox = ev.map((x, n) => ({ x, n })).filter(({ x }) => x.t >= Math.min(hoje, ev[0]?.t ?? 0) && (x.t >= hoje || ini === 0)), conta = (m: number) => ev.filter((x) => x.y === mes.y && x.m === m).length, mx = Math.max(1, ...Array.from({ length: 12 }, (_, m) => conta(m)))
    const fw = cel ? Math.min(320, W * 0.86) : med ? 300 : clampN(W * 0.262, 300, 384), fh = fw / (928 / 1365)
    const papel: React.CSSProperties = { position: "absolute", left: "2.9%", top: "18.6%", width: "89.6%", height: "76.6%", fontSize: fw / 21.5 }
    const fundoPapel: React.CSSProperties = { backgroundImage: `url(${FOLHINHA})`, backgroundSize: `${fw}px ${fh}px`, backgroundPosition: `${-fw * 0.029}px ${-fh * 0.186}px` }
    const painel: React.CSSProperties = { background: "rgba(12,29,20,.58)", WebkitBackdropFilter: "blur(18px) saturate(1.2)", backdropFilter: "blur(18px) saturate(1.2)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.16),inset 0 0 0 1px rgba(244,239,227,.1),0 30px 70px -24px rgba(0,0,0,.6)", borderRadius: 22 }
    const seta: React.CSSProperties = { width: 44, height: 44, borderRadius: "50%", border: "1px solid rgba(244,239,227,.3)", background: "transparent", color: "#F4EFE3", display: "grid", placeItems: "center", cursor: "pointer" }
    const bot: React.CSSProperties = { font: `500 16px ${SANS}`, minHeight: 46, padding: "0 20px", borderRadius: 24, cursor: "pointer" }
    const S = ({ d }: { d: string }) => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
    return (
        <div ref={ref} className="lada-ag" style={{ width: "100%", color: "#F4EFE3", display: "flex", flexDirection: cel ? "column" : "row", gap: cel ? 34 : med ? 30 : 52, alignItems: cel ? "center" : "flex-start", ...style }}>
            <style>{`
.lada-ag button:focus-visible{outline:2px solid #E3C78F;outline-offset:3px}
.lada-ag .dia{transition:background .2s,transform .2s cubic-bezier(.2,.8,.2,1)}.lada-ag button.dia:hover{transform:scale(1.1)}
.lada-ag .li{transition:background .2s}.lada-ag .li:hover{background:rgba(244,239,227,.07)}.lada-ag .ms:hover .bar{filter:brightness(1.25)}
.lada-ag .sc:hover{background:rgba(244,239,227,.12)!important}.lada-ag .ou:hover{filter:brightness(1.07)}.lada-ag button:disabled{opacity:.35;cursor:default}
@keyframes lada-solta{0%{transform:rotateX(0)}26%{transform:rotateX(26deg) translateY(-1%)}42%{transform:rotateX(34deg) translateY(1%) rotate(1.5deg)}82%{opacity:1}100%{transform:translate(16%,124%) rotateX(10deg) rotate(17deg);opacity:0}}
@keyframes lada-volta{0%{transform:translate(-8%,-34%) rotateX(-58deg) rotate(-5deg);opacity:0}35%{opacity:1}72%{transform:rotateX(9deg)}100%{transform:rotateX(0)}}
@keyframes lada-balanca{0%{transform:rotate(0)}25%{transform:rotate(.9deg)}55%{transform:rotate(-.6deg)}80%{transform:rotate(.25deg)}100%{transform:rotate(0)}}`}</style>
            {/* folhinha */}
            <div style={{ flex: "none", width: fw }}>
                <div key={k.current} style={{ position: "relative", width: fw, height: fh, transformOrigin: "48% 3%", animation: k.current && !estatico ? "lada-balanca .95s ease-out" : undefined, perspective: 1100 }}>
                    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${FOLHINHA})`, backgroundSize: "100% 100%", filter: "drop-shadow(0 26px 34px rgba(3,10,6,.6)) drop-shadow(0 4px 6px rgba(3,10,6,.4))" }} />
                    <div aria-live="polite" style={papel}><Folha e={ant?.volta ? ev[Math.min(ev.length - 1, i + 1)] : e} /></div>
                    {ant && <div key={ant.k} aria-hidden style={{ ...papel, ...fundoPapel, transformOrigin: "50% 0", boxShadow: "0 18px 30px rgba(30,18,8,.4)", animation: `${ant.volta ? "lada-volta .62s cubic-bezier(.25,.7,.3,1)" : "lada-solta .85s cubic-bezier(.5,.05,.75,.6)"} both` }}><Folha e={ant.volta ? e : ant.e} /></div>}
                </div>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", alignItems: "center", marginTop: 20, paddingRight: fw * 0.06 }}>
                    <button type="button" className="sc" style={seta} disabled={i <= 0} aria-label="Atividade anterior" onClick={() => vai(i - 1)}><S d="M10 3 5 8l5 5" /></button>
                    {e && <button type="button" className="ou" style={{ ...bot, border: 0, color: "#10261A", fontWeight: 600, background: "linear-gradient(180deg,#F3DFAE,#D9B574 52%,#C6A062)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.7),0 8px 18px -8px rgba(0,0,0,.6)" }} onClick={() => ics(e)}>Salvar na agenda</button>}
                    <button type="button" className="sc" style={seta} disabled={i >= ev.length - 1} aria-label="Próxima atividade" onClick={() => vai(i + 1)}><S d="m6 3 5 5-5 5" /></button>
                </div>
            </div>
            {/* ano, mês e lista */}
            <div style={{ ...painel, flex: 1, minWidth: 0, width: cel ? "100%" : undefined, boxSizing: "border-box", padding: cel ? "20px 16px 14px" : med ? "26px 26px 18px" : "32px 36px 24px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
                    <h3 aria-live="polite" style={{ font: `600 clamp(28px,${cel ? "7.6vw" : "2.5vw"},42px)/1 ${SERIF}`, margin: 0 }}>{MES[mes.m][0].toUpperCase() + MES[mes.m].slice(1)} <span style={{ color: "#E3C78F", fontVariantNumeric: "lining-nums" }}>{mes.y}</span></h3>
                    <div style={{ display: "flex", gap: 8 }}><button type="button" className="sc" style={seta} aria-label="Mês anterior" onClick={() => muda(-1)}><S d="M10 3 5 8l5 5" /></button><button type="button" className="sc" style={seta} aria-label="Próximo mês" onClick={() => muda(1)}><S d="m6 3 5 5-5 5" /></button></div>
                </div>
                {/* o ano por estações */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(12,1fr)", gap: cel ? 3 : 6, marginTop: cel ? 16 : 22 }}>
                    {MES.map((n, m) => { const c = conta(m), on = m === mes.m, es = EST.find((x) => x.m.includes(m))!; return (
                        <button key={m} type="button" className="ms" aria-pressed={on} aria-label={`${n}, ${c} ${c === 1 ? "atividade" : "atividades"}`} onClick={() => setMes({ y: mes.y, m })} style={{ border: 0, background: "transparent", color: "inherit", padding: 0, cursor: "pointer", display: "flex", flexDirection: "column", gap: 7 }}>
                            <span style={{ height: cel ? 34 : 46, display: "flex", alignItems: "flex-end" }}><span className="bar" style={{ width: "100%", height: c ? `${34 + (66 * c) / mx}%` : 5, borderRadius: c ? "0 14px 0 5px" : 3, background: es.c, opacity: on ? 1 : c ? 0.62 : 0.26, transition: "height .35s cubic-bezier(.2,.8,.2,1),opacity .2s" }} /></span>
                            <span style={{ font: `${on ? 600 : 400} ${cel ? 12.5 : 15}px/1 ${SANS}`, color: on ? "#F4EFE3" : "rgba(244,239,227,.76)", textAlign: "center", width: "100%" }}>{n.slice(0, 3)}</span>
                        </button>) })}
                </div>
                <div aria-hidden style={{ display: "grid", gridTemplateColumns: "repeat(12,1fr)", gap: cel ? 3 : 6, marginTop: 9 }}>{EST.map((x, n) => <div key={n} style={{ gridColumn: `span ${x.m.length}`, borderTop: `2px solid ${x.c}`, paddingTop: 6, font: `400 ${cel ? 12 : 14}px/1.1 ${SANS}`, color: "rgba(244,239,227,.8)", overflow: "hidden", whiteSpace: "nowrap" }}>{x.m.length > 1 && (!cel || x.m.length > 2) ? x.n : ""}</div>)}</div>
                <div style={{ display: "grid", gridTemplateColumns: W < 940 ? "1fr" : "minmax(0,1.02fr) minmax(0,1fr)", gap: W < 940 ? 18 : 40, marginTop: cel ? 18 : 26, alignItems: "start" }}>
                    <div role="group" aria-label={`Dias de ${MES[mes.m]}`} style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", rowGap: cel ? 2 : 4 }}>
                        {["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map((d) => <div key={d} aria-hidden style={{ font: `400 ${cel ? 13 : 14}px/28px ${SANS}`, textAlign: "center", color: "rgba(244,239,227,.7)" }}>{d}</div>)}
                        {cel7.map((d, n) => { const x = d ? doMes.filter((q) => q.x.d === d) : [], on = !!x.length && x.some((q) => q.n === i), hj = num(mes.y, mes.m, d) === hoje, cc: React.CSSProperties = { width: cel ? 40 : 44, height: cel ? 40 : 44, margin: "0 auto", display: "grid", placeItems: "center", font: `${x.length ? 600 : 400} ${cel ? 16 : 17}px/1 ${SANS}`, fontVariantNumeric: "tabular-nums", border: 0, padding: 0 }
                            if (!d) return <div key={n} />
                            if (!x.length) return <div key={n} style={{ ...cc, color: "rgba(244,239,227,.72)", boxShadow: hj ? "inset 0 0 0 1px rgba(244,239,227,.6)" : "none", borderRadius: "50%" }}>{d}</div>
                            return <button key={n} type="button" className="dia" aria-pressed={on} aria-label={`${d} de ${MES[mes.m]}: ${x.map((q) => q.x.title).join("; ")}`} onClick={() => vai(x[0].n)} style={{ ...cc, cursor: "pointer", color: "#10261A", background: COR[x[0].x.kind] || COR.Outro, borderRadius: "4px 20px 4px 20px", boxShadow: on ? "0 0 0 2px #10261A,0 0 0 4px #F4EFE3" : "none" }}>{d}</button> })}
                    </div>
                    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                        {(doMes.length ? doMes : prox.slice(0, 3)).slice(0, 4).map(({ x, n }) => (
                            <li key={n} style={{ borderTop: "1px solid rgba(244,239,227,.16)" }}>
                                <button type="button" className="li" aria-pressed={n === i} onClick={() => vai(n)} style={{ display: "flex", gap: 14, alignItems: "flex-start", width: "100%", textAlign: "left", border: 0, background: n === i ? "rgba(244,239,227,.09)" : "transparent", color: "inherit", padding: "13px 10px", cursor: "pointer", borderRadius: 8 }}>
                                    <span aria-hidden style={{ flex: "none", width: 13, height: 13, marginTop: 6, borderRadius: "1px 8px 1px 8px", background: COR[x.kind] || COR.Outro }} />
                                    <span style={{ minWidth: 0 }}><span style={{ display: "block", font: `600 20px/1.18 ${SERIF}` }}>{x.title}</span><span style={{ display: "block", font: `400 15px/1.45 ${SANS}`, color: "rgba(244,239,227,.8)", marginTop: 2 }}>{x.kind}, {x.d} de {MES[x.m]}{x.time ? `, ${x.time}` : ""}</span></span>
                                </button>
                            </li>
                        ))}
                        {!ev.length && <li style={{ font: `500 20px/1.3 ${SERIF}`, padding: "16px 0" }}>Nenhuma atividade marcada. Novas datas em breve.</li>}
                        {!!ev.length && !doMes.length && <li style={{ font: `400 15px/1.45 ${SANS}`, color: "rgba(244,239,227,.8)", padding: "12px 10px", borderTop: "1px solid rgba(244,239,227,.16)" }}>Nada marcado em {MES[mes.m]}. Estas são as próximas datas.</li>}
                    </ul>
                </div>
            </div>
        </div>
    )
}
const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const at = (date: string, kind: string, title: string, time: string, place: string) => ({ date, kind, title, time, place })
Agenda.displayName = "Agenda"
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
    startMonth: { type: ControlType.Date, title: "Mês inicial", optional: true },
})
