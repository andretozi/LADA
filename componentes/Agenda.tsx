// Agenda: calendário do mês, próximas atividades e botão que salva no celular (.ics).
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const MES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]
const TIPOS = ["Encontro", "Chamada", "Processo seletivo", "Congresso"]
const prazo = (t: string) => t === "Chamada" || t === "Processo seletivo"
interface Ativ { title: string; kind: string; date: string; time: string; place: string }
interface Props { events: Ativ[]; startMonth: string; style?: React.CSSProperties }
const p2 = (n: number) => String(n).padStart(2, "0")
const dia = (s: string) => (s || "").slice(0, 10)

function ics(a: Ativ) {
    const d = dia(a.date).replace(/-/g, ""), m = /(\d{1,2})[h:](\d{2})?/.exec(a.time || "")
    const n = new Date(`${dia(a.date)}T12:00:00`); n.setDate(n.getDate() + 1)
    const seg = `${n.getFullYear()}${p2(n.getMonth() + 1)}${p2(n.getDate())}`, esc = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n")
    const q = m ? [`DTSTART;TZID=America/Sao_Paulo:${d}T${p2(+m[1])}${m[2] || "00"}00`, "DURATION:PT2H"] : [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${seg}`]
    const txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LADA PUC-SP//Agenda//PT", "BEGIN:VEVENT", `UID:${d}-${encodeURIComponent(a.title)}@lada`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, ...q, `SUMMARY:${esc(a.title)}`, `LOCATION:${esc(a.place || "")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n")
    const u = URL.createObjectURL(new Blob([txt], { type: "text/calendar" })), l = document.createElement("a")
    l.href = u; l.download = "atividade-lada.ics"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500)
}

/**
 * Agenda
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Agenda({ events = [], startMonth = "", style }: Props) {
    const ord = React.useMemo(() => [...events].filter((e) => e.date).sort((a, b) => dia(a.date).localeCompare(dia(b.date))), [events])
    const inicio = () => { const b = dia(startMonth) || dia(ord[0]?.date) || "2027-03-01"; return [+b.slice(0, 4), +b.slice(5, 7) - 1] }
    const [ym, setYm] = React.useState<number[]>(inicio), [hoje, setHoje] = React.useState("")
    React.useEffect(() => {
        if (RenderTarget.current() === RenderTarget.canvas) { setYm(inicio()); return }
        const d = new Date(), h = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; setHoje(h)
        const prox = ord.find((e) => dia(e.date) >= h); if (prox) setYm([+prox.date.slice(0, 4), +prox.date.slice(5, 7) - 1])
    }, [ord, startMonth])
    const [y, m] = ym, pre = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), chave = `${y}-${p2(m + 1)}`
    const vira = (d: number) => setYm(([a, b]) => { const t = new Date(a, b + d, 1); return [t.getFullYear(), t.getMonth()] })
    const doMes = ord.filter((e) => dia(e.date).startsWith(chave)), proximas = ord.filter((e) => !hoje || dia(e.date) >= hoje).slice(0, 5)
    const lista = doMes.length ? doMes : proximas
    const seta: React.CSSProperties = { width: 44, height: 44, borderRadius: 999, border: "1px solid rgba(244,239,227,.35)", background: "transparent", color: "#F4EFE3", font: `400 18px ${SANS}`, cursor: "pointer" }
    return (
        <div className="lada-ag" style={{ width: "100%", color: "#F4EFE3", display: "flex", flexWrap: "wrap", gap: "44px 72px", alignItems: "flex-start", ...style }}>
            <style>{`.lada-ag :focus-visible{outline:2px solid #E3C78F;outline-offset:3px}`}</style>
            <div style={{ flex: "1 1 320px", maxWidth: 460, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                    <div aria-live="polite" style={{ flex: 1, font: `600 30px ${SERIF}` }}>{MES[m]} <span style={{ color: "#E3C78F" }}>{y}</span></div>
                    <button style={seta} aria-label="Mês anterior" onClick={() => vira(-1)}>←</button><button style={seta} aria-label="Próximo mês" onClick={() => vira(1)}>→</button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", rowGap: 4, textAlign: "center", font: `400 16px ${SANS}` }}>
                    {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => <div key={i} aria-hidden style={{ padding: "8px 0", color: "rgba(244,239,227,.7)", fontSize: 14 }}>{d}</div>)}
                    {Array.from({ length: pre }, (_, i) => <div key={`v${i}`} />)}
                    {Array.from({ length: n }, (_, i) => {
                        const k = `${chave}-${p2(i + 1)}`, ev = ord.filter((e) => dia(e.date) === k), pz = ev.length && ev.every((e) => prazo(e.kind))
                        return <div key={k} title={ev.map((e) => e.title).join(", ")} aria-label={ev.length ? `${i + 1}: ${ev.map((e) => e.title).join(", ")}` : undefined} style={{ aspectRatio: "1", display: "grid", placeItems: "center", borderRadius: 999, fontWeight: ev.length ? 600 : 400, background: ev.length ? (pz ? "#A8CB8C" : "#BF9B5E") : "transparent", color: ev.length ? "#173323" : "#F4EFE3", boxShadow: k === hoje ? "inset 0 0 0 1.5px #E3C78F" : "none" }}>{i + 1}</div>
                    })}
                </div>
                <div style={{ display: "flex", gap: 22, marginTop: 18, font: `400 15px ${SANS}`, color: "rgba(244,239,227,.85)" }}>
                    {[["#BF9B5E", "Evento"], ["#A8CB8C", "Prazo ou chamada"]].map((l) => <span key={l[1]} style={{ display: "flex", alignItems: "center", gap: 8 }}><i style={{ width: 11, height: 11, borderRadius: 9, background: l[0] }} />{l[1]}</span>)}
                </div>
            </div>
            <div style={{ flex: "1.5 1 340px", minWidth: 0 }}>
                <div style={{ font: `400 16px ${SANS}`, color: "rgba(244,239,227,.8)", padding: "10px 0 16px" }}>{doMes.length ? `Atividades de ${MES[m].toLowerCase()}` : "Sem atividades neste mês. Veja as próximas:"}</div>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid rgba(244,239,227,.22)" }}>
                    {lista.map((e, i) => (
                        <li key={i} style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px", alignItems: "center", padding: "20px 0", borderBottom: "1px solid rgba(244,239,227,.22)" }}>
                            <div style={{ width: 58, textAlign: "center", flex: "none" }}><div style={{ font: `600 40px/1 ${SERIF}`, color: "#E3C78F" }}>{dia(e.date).slice(8)}</div><div style={{ font: `500 14px ${SANS}` }}>{MES[+dia(e.date).slice(5, 7) - 1].slice(0, 3).toLowerCase()}</div></div>
                            <div style={{ flex: "1 1 190px", minWidth: 0 }}>
                                <div style={{ font: `500 14px ${SANS}`, color: prazo(e.kind) ? "#A8CB8C" : "#E3C78F" }}>{e.kind}</div>
                                <div style={{ font: `600 23px/1.2 ${SERIF}`, margin: "2px 0" }}>{e.title}</div>
                                <div style={{ font: `400 15px ${SANS}`, color: "rgba(244,239,227,.8)" }}>{[e.time, e.place].filter(Boolean).join(" · ")}</div>
                            </div>
                            <button onClick={() => ics(e)} aria-label={`Salvar ${e.title} na agenda`} style={{ font: `500 15px ${SANS}`, color: "#F4EFE3", background: "transparent", border: "1px solid rgba(244,239,227,.45)", borderRadius: 999, padding: "10px 18px", cursor: "pointer", whiteSpace: "nowrap" }}>+ Agenda</button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}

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
    startMonth: { type: ControlType.Date, title: "Mês inicial", optional: true },
})
