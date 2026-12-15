// Acervo científico: busca por título, autor ou tema, com filtros por tipo, tema e ano.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const TIPOS = ["Artigo", "Revista LADA", "Obra coletiva", "Anais de evento"]
interface Item { title: string; authors: string; kind: string; theme: string; year: string; file?: string; link?: string; citation: string }
interface Props { items: Item[]; style?: React.CSSProperties }
const limpa = (s: string) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/**
 * Acervo
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Acervo({ items = [], style }: Props) {
    const [q, setQ] = React.useState(""), [tipo, setTipo] = React.useState(""), [tema, setTema] = React.useState(""), [ano, setAno] = React.useState(""), [copiado, setCopiado] = React.useState(-1)
    const unicos = (k: "kind" | "theme" | "year") => [...new Set(items.map((i) => i[k]).filter(Boolean))]
    const anos = unicos("year").sort().reverse()
    const achados = items.map((it, i) => ({ it, i })).filter(({ it }) => (!tipo || it.kind === tipo) && (!tema || it.theme === tema) && (!ano || it.year === ano) && limpa(`${it.title} ${it.authors} ${it.theme} ${it.kind}`).includes(limpa(q.trim())))
    const limpar = () => { setQ(""); setTipo(""); setTema(""); setAno("") }
    const citar = (it: Item, i: number) => { navigator.clipboard?.writeText(it.citation || `${it.authors}. ${it.title}. ${it.kind}, LADA, Liga Acadêmica de Direito Ambiental da PUC-SP, São Paulo, ${it.year}.`).then(() => { setCopiado(i); setTimeout(() => setCopiado(-1), 2200) }).catch(() => {}) }
    const chip = (on: boolean): React.CSSProperties => ({ font: `500 15px ${SANS}`, padding: "9px 16px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? "#173323" : "rgba(23,51,35,.28)"}`, background: on ? "#173323" : "transparent", color: on ? "#F4EFE3" : "#173323", transition: "background .2s,color .2s" })
    const sel: React.CSSProperties = { font: `500 15px ${SANS}`, padding: "9px 14px", borderRadius: 999, border: "1px solid rgba(23,51,35,.28)", background: "transparent", color: "#173323", cursor: "pointer" }
    const acao: React.CSSProperties = { font: `500 15px ${SANS}`, color: "#173323", background: "transparent", border: "1px solid rgba(23,51,35,.4)", borderRadius: 999, padding: "8px 16px", cursor: "pointer", textDecoration: "none", whiteSpace: "nowrap" }
    return (
        <div style={{ width: "100%", color: "#173323", ...style }}>
            <style>{`.lada-ac :focus-visible{outline:2px solid #7E6030;outline-offset:3px}.lada-ac input::placeholder{color:rgba(23,51,35,.62)}.lada-linha{transition:background .25s}.lada-linha:hover{background:rgba(168,203,140,.2)}`}</style>
            <div className="lada-ac">
                <label style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1.5px solid #173323", paddingBottom: 10 }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#173323" strokeWidth="1.8" strokeLinecap="round" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
                    <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Buscar no acervo</span>
                    <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busque por título, autor ou tema" style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", font: `500 22px ${SERIF}`, color: "#173323" }} />
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "18px 0 10px" }}>
                    <button style={chip(!tipo)} aria-pressed={!tipo} onClick={() => setTipo("")}>Todos</button>
                    {TIPOS.filter((t) => items.some((i) => i.kind === t)).map((t) => <button key={t} style={chip(tipo === t)} aria-pressed={tipo === t} onClick={() => setTipo(tipo === t ? "" : t)}>{t}</button>)}
                    <select aria-label="Tema" value={tema} onChange={(e) => setTema(e.target.value)} style={sel}><option value="">Todos os temas</option>{unicos("theme").map((t) => <option key={t}>{t}</option>)}</select>
                    <select aria-label="Ano" value={ano} onChange={(e) => setAno(e.target.value)} style={sel}><option value="">Todos os anos</option>{anos.map((t) => <option key={t}>{t}</option>)}</select>
                </div>
                <div aria-live="polite" style={{ font: `400 15px ${SANS}`, color: "rgba(23,51,35,.75)", padding: "8px 0" }}>{achados.length === 1 ? "1 publicação" : `${achados.length} publicações`}</div>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid rgba(23,51,35,.2)" }}>
                    {achados.map(({ it, i }) => {
                        const href = it.file || it.link
                        return (
                            <li key={i} className="lada-linha" style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px", alignItems: "center", padding: "18px 8px", borderBottom: "1px solid rgba(23,51,35,.2)" }}>
                                <div style={{ flex: "1 1 260px", minWidth: 0 }}>
                                    <div style={{ font: `500 14px ${SANS}`, color: "#5E1F22" }}>{[it.kind, it.theme].filter(Boolean).join(" · ")}</div>
                                    <div style={{ font: `600 24px/1.18 ${SERIF}`, margin: "3px 0" }}>{it.title}</div>
                                    <div style={{ font: `400 15px ${SANS}`, color: "rgba(23,51,35,.78)" }}>{[it.authors, it.year].filter(Boolean).join(" · ")}</div>
                                </div>
                                <div style={{ display: "flex", gap: 8 }}>
                                    <button style={acao} onClick={() => citar(it, i)}>{copiado === i ? "Citação copiada" : "Copiar citação"}</button>
                                    {href && <a style={{ ...acao, background: "#173323", color: "#F4EFE3", borderColor: "#173323" }} href={href} target="_blank" rel="noopener noreferrer">Abrir PDF</a>}
                                </div>
                            </li>
                        )
                    })}
                </ul>
                {!achados.length && <div style={{ padding: "30px 8px" }}><p style={{ font: `500 22px/1.3 ${SERIF}`, margin: "0 0 14px" }}>Nenhuma publicação com esses filtros.</p><button style={acao} onClick={limpar}>Limpar busca e filtros</button></div>}
            </div>
        </div>
    )
}

const pub = (title: string, authors: string, kind: string, theme: string, year: string) => ({ title, authors, kind, theme, year, citation: "" })
addPropertyControls(Acervo, {
    items: {
        type: ControlType.Array, title: "Publicações",
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Título", defaultValue: "[Título do artigo científico]" },
                authors: { type: ControlType.String, title: "Autoria", defaultValue: "[Autor(a)]" },
                kind: { type: ControlType.Enum, title: "Tipo", options: TIPOS, defaultValue: "Artigo" },
                theme: { type: ControlType.String, title: "Tema", defaultValue: "Clima" },
                year: { type: ControlType.String, title: "Ano", defaultValue: "2027" },
                file: { type: ControlType.File, title: "PDF", allowedFileTypes: ["pdf"] },
                link: { type: ControlType.Link, title: "ou link" },
                citation: { type: ControlType.String, title: "Citação ABNT", displayTextArea: true, defaultValue: "" },
            },
        },
        defaultValue: [
            pub("[Título do artigo científico]", "[Autor(a)] e [Autor(a)]", "Artigo", "Clima", "2027"), pub("[Título da obra coletiva]", "Organização: [Nome]", "Obra coletiva", "Biodiversidade", "2026"),
            pub("[Título do artigo científico]", "[Autor(a)]", "Artigo", "Biodiversidade", "2026"), pub("[Título do resumo apresentado]", "[Autor(a)]", "Anais de evento", "Clima", "2026"),
        ],
    },
})
