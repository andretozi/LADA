// Estante da LADA: cada integrante é um livro. A lombada traz nome e cargo;
// ao clicar, o livro sai da estante, gira e abre com foto e biografia.
import * as React from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const CAPAS = [
    { bg: "#173323", ink: "#F4EFE3", fio: "#BF9B5E" },
    { bg: "#5E1F22", ink: "#F4EFE3", fio: "#BF9B5E" },
    { bg: "#2C4934", ink: "#F4EFE3", fio: "#BF9B5E" },
    { bg: "#E9E0CB", ink: "#173323", fio: "#7E6030" },
    { bg: "#7E6030", ink: "#F4EFE3", fio: "#F2DFA0" },
    { bg: "#3F5F3D", ink: "#F4EFE3", fio: "#BF9B5E" },
]
const num = (i: number, k: number) => { const t = Math.sin(i * 91.7 + k * 47.3) * 9973.13; return t - Math.floor(t) }

function Espiral({ cor, size = 22 }: { cor: string; size?: number }) {
    let d = "M12 12"
    for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 5, r = 1 + (i / 60) * 9; d += ` L${(12 + Math.cos(a) * r).toFixed(1)} ${(12 + Math.sin(a) * r).toFixed(1)}` }
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth="1.2" strokeLinecap="round" aria-hidden><path d={d} /></svg>
}
function Folha({ cor, size = 22 }: { cor: string; size?: number }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth="1.2" strokeLinecap="round" aria-hidden><path d="M5 21C3 11 9 4 20 3c1 11-5 17-15 18ZM5 21 16 8M9 16l-1-5M9 16l5 0M12.5 12l-.6-4.6M12.5 12l4.8-.4" /></svg>
}

interface Pessoa { name: string; role: string; group: string; bio: string; photo?: { src?: string; alt?: string }; lattes?: string; linkedin?: string }
interface Props { people: Pessoa[]; style?: React.CSSProperties }

const GRUPOS = ["Diretoria", "Conselho", "Membros", "Professores orientadores"]

function Livro({ p, i, onClose, onGo, from, total }: { p: Pessoa; i: number; onClose: () => void; onGo: (d: number) => void; from: DOMRect | null; total: number }) {
    const [fase, setFase] = React.useState(0)
    const [vw, setVw] = React.useState({ w: window.innerWidth, h: window.innerHeight })
    const fechar = React.useRef<HTMLButtonElement>(null)
    const c = CAPAS[i % CAPAS.length]
    const reduce = React.useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, [])
    const small = vw.w < 760
    const PH = Math.min(small ? 560 : 540, vw.h - (small ? 130 : 120)), PW = small ? Math.min(340, vw.w - 40) : Math.min(400, (vw.w - 160) / 2, PH * 0.76)
    const D = 46
    React.useEffect(() => {
        const r = () => setVw({ w: window.innerWidth, h: window.innerHeight })
        const a = setTimeout(() => setFase(1), 30), b = setTimeout(() => setFase(2), reduce ? 40 : 760)
        const foco = document.activeElement as HTMLElement | null
        window.addEventListener("resize", r); const o = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"
        setTimeout(() => fechar.current?.focus({ preventScroll: true }), 60)
        return () => { clearTimeout(a); clearTimeout(b); window.removeEventListener("resize", r); document.documentElement.style.overflow = o; foco?.focus?.({ preventScroll: true }) }
    }, [])
    const sair = () => { setFase(1); setTimeout(() => setFase(0), reduce ? 0 : 480); setTimeout(onClose, reduce ? 10 : 1000) }
    React.useEffect(() => {
        const k = (e: KeyboardEvent) => { if (e.key === "Escape") sair(); if (e.key === "ArrowRight") onGo(1); if (e.key === "ArrowLeft") onGo(-1) }
        window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k)
    })
    const s = from ? from.height / PH : 0.7
    const dx = from ? from.left + from.width / 2 - vw.w / 2 : 0, dy = from ? from.top + from.height / 2 - vw.h / 2 : 0
    const t = fase === 0
        ? `translate3d(${dx}px,${dy}px,0) scale(${s}) rotateY(90deg)`
        : fase === 1 ? `translate3d(0,0,0) scale(1) rotateY(22deg)` : `translate3d(${small ? 0 : PW / 2}px,0,0) scale(1) rotateY(0deg)`
    const ease = "cubic-bezier(.2,.75,.2,1)", dur = reduce ? "0s" : ".75s"
    const face: React.CSSProperties = { position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }
    const papel = "linear-gradient(90deg, rgba(60,40,10,.22), rgba(60,40,10,.05) 7%, rgba(255,255,255,0) 16%), #F7F2E6"
    const foto = (estilo: React.CSSProperties) => (
        <div style={{ position: "relative", overflow: "hidden", background: "linear-gradient(160deg,#c9d6bd,#8fa98a)", ...estilo }}>
            {p.photo?.src ? <img src={p.photo.src} alt={p.photo.alt || `Retrato de ${p.name}`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                : <svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMax slice" style={{ width: "100%", height: "100%", display: "block" }} aria-label="Espaço para a foto"><circle cx="50" cy="52" r="15" fill="#3F5F3D" opacity=".75" /><path d="M18 120c2-28 16-40 32-40s30 12 32 40Z" fill="#3F5F3D" opacity=".75" /></svg>}
        </div>
    )
    const botao: React.CSSProperties = { font: `500 14px ${SANS}`, letterSpacing: ".02em", color: "#173323", border: "1px solid rgba(23,51,35,.45)", borderRadius: 999, padding: "9px 16px", textDecoration: "none", background: "transparent", cursor: "pointer" }
    const seta: React.CSSProperties = { width: 48, height: 48, borderRadius: 999, border: "1px solid rgba(244,239,227,.5)", background: "rgba(23,51,35,.6)", color: "#F4EFE3", font: `400 20px ${SANS}`, cursor: "pointer", display: "grid", placeItems: "center" }
    const links = [["Lattes", p.lattes], ["LinkedIn", p.linkedin]].filter((l) => l[1])
    return createPortal(
        <div role="dialog" aria-modal="true" aria-label={`${p.name}, ${p.role}`} style={{ position: "fixed", inset: 0, zIndex: 1000, display: "grid", placeItems: "center", perspective: 1800, overflow: "hidden" }}>
            <div onClick={sair} style={{ position: "absolute", inset: 0, background: "rgba(12,27,18,.86)", opacity: fase ? 1 : 0, transition: "opacity .5s" }} />
            <div style={{ position: "relative", width: PW, height: PH, transformStyle: "preserve-3d", transform: t, transition: `transform ${dur} ${ease}` }}>
                {/* contracapa e miolo */}
                <div style={{ ...face, background: c.bg, borderRadius: "3px 8px 8px 3px", inset: -12, left: 0, transform: `translateZ(${-D / 2}px)`, backfaceVisibility: "visible", boxShadow: "0 40px 80px rgba(0,0,0,.45)" }} />
                <div style={{ position: "absolute", right: 0, top: 2, bottom: 2, width: D - 6, background: "repeating-linear-gradient(90deg,#efe7d3 0 2px,#d9cfb6 2px 3px)", transform: "rotateY(90deg)", transformOrigin: "right", marginRight: 0 }} />
                {/* lombada */}
                <div style={{ position: "absolute", left: -D / 2, top: -7, bottom: -7, width: D, background: c.bg, transform: "rotateY(-90deg)", display: "grid", placeItems: "center" }} />
                {/* página direita */}
                <div style={{ ...face, background: papel, borderRadius: "0 5px 5px 0", transform: `translateZ(${D / 2 - 6}px)`, color: "#173323", padding: small ? "22px 22px 18px" : "38px 38px 26px 44px", boxSizing: "border-box", display: "flex", flexDirection: "column", overflowY: "auto" }}>
                    {small && foto({ width: "100%", height: PH * 0.38, flex: "none", marginBottom: 18 })}
                    <div style={{ font: `500 13px ${SANS}`, letterSpacing: ".06em", color: "#5E1F22" }}>{p.role}</div>
                    <h3 style={{ font: `600 ${small ? 28 : 36}px/1.06 ${SERIF}`, margin: "8px 0 0" }}>{p.name}</h3>
                    <div style={{ height: 1, background: "#BF9B5E", margin: small ? "14px 0" : "20px 0", flex: "none" }} />
                    <p style={{ font: `400 ${small ? 15 : 16}px/1.6 ${SANS}`, margin: 0, whiteSpace: "pre-line" }}>{p.bio}</p>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: "auto", paddingTop: 18 }}>
                        {links.map((l) => <a key={l[0]} href={l[1]} target="_blank" rel="noopener noreferrer" style={botao}>{l[0]}</a>)}
                    </div>
                    {!small && <div style={{ font: `italic 500 15px ${SERIF}`, color: "#7E6030", textAlign: "right", marginTop: 12 }}>{p.group}</div>}
                </div>
                {/* capa que abre */}
                <div style={{ position: "absolute", inset: -7, left: 0, transformStyle: "preserve-3d", transformOrigin: "left center", transform: `translateZ(${D / 2}px) rotateY(${fase === 2 ? -180 : 0}deg)`, transition: `transform ${reduce ? "0s" : ".95s"} cubic-bezier(.45,.05,.2,1)` }}>
                    <div style={{ ...face, background: c.bg, borderRadius: "3px 8px 8px 3px", color: c.ink, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 34, boxSizing: "border-box" }}>
                        <div style={{ position: "absolute", inset: 16, border: `1px solid ${c.fio}` }} /><div style={{ position: "absolute", inset: 21, border: `1px solid ${c.fio}`, opacity: 0.5 }} />
                        {i % 2 ? <Folha cor={c.fio} size={54} /> : <Espiral cor={c.fio} size={54} />}
                        <div style={{ font: `600 34px/1.08 ${SERIF}`, margin: "22px 0 10px" }}>{p.name}</div>
                        <div style={{ font: `500 14px ${SANS}`, color: c.fio }}>{p.role}</div>
                    </div>
                    <div style={{ ...face, transform: "rotateY(180deg)", background: c.bg, borderRadius: "8px 3px 3px 8px", padding: 7, boxSizing: "border-box" }}>
                        <div style={{ width: "100%", height: "100%", background: "linear-gradient(270deg, rgba(60,40,10,.25), rgba(60,40,10,.05) 7%, rgba(255,255,255,0) 16%), #F7F2E6", padding: 26, boxSizing: "border-box" }}>{foto({ width: "100%", height: "100%" })}</div>
                    </div>
                </div>
            </div>
            <button ref={fechar} onClick={sair} aria-label="Fechar livro" style={{ ...seta, position: "absolute", top: 18, right: 18 }}>×</button>
            {total > 1 && <div style={{ position: "absolute", bottom: 18, left: 0, right: 0, display: "flex", gap: 12, justifyContent: "center" }}>
                <button onClick={() => onGo(-1)} aria-label="Integrante anterior" style={seta}>←</button>
                <button onClick={() => onGo(1)} aria-label="Próximo integrante" style={seta}>→</button>
            </div>}
        </div>, document.body)
}

/**
 * Estante de livros
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function EstanteLivros({ people = [], style }: Props) {
    const trilho = React.useRef<HTMLDivElement>(null)
    const [aberto, setAberto] = React.useState<number | null>(null)
    const [de, setDe] = React.useState<DOMRect | null>(null)
    const [hover, setHover] = React.useState(-1)
    const [visto, setVisto] = React.useState(RenderTarget.current() === RenderTarget.canvas)
    const [grupo, setGrupo] = React.useState(GRUPOS[0])
    const arr = React.useRef({ down: false, x: 0, s: 0, moved: false })
    const lista = React.useMemo(() => [...people].map((p, k) => ({ ...p, k })).sort((a, b) => GRUPOS.indexOf(a.group) - GRUPOS.indexOf(b.group) || a.k - b.k), [people])
    const grupos = GRUPOS.filter((g) => lista.some((p) => p.group === g))

    React.useEffect(() => {
        const el = trilho.current; if (!el) return
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); io.disconnect() } }, { threshold: 0.15 }); io.observe(el)
        const sc = () => {
            const meio = el.scrollLeft + 80; let g = grupos[0]
            if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 && el.scrollWidth > el.clientWidth + 8) g = grupos[grupos.length - 1]
            else el.querySelectorAll<HTMLElement>("[data-grupo]").forEach((n) => { if (n.offsetLeft <= meio) g = n.dataset.grupo! })
            if (el.scrollWidth > el.clientWidth + 8) setGrupo(g)
        }
        el.addEventListener("scroll", sc, { passive: true })
        return () => { io.disconnect(); el.removeEventListener("scroll", sc) }
    }, [grupos.join()])

    const ir = (g: string) => {
        const el = trilho.current, n = el?.querySelector<HTMLElement>(`[data-grupo="${g}"]`); setGrupo(g)
        if (el && n) el.scrollTo({ left: n.offsetLeft - 8, behavior: "smooth" })
    }
    const abrir = (i: number, el: HTMLElement) => { if (arr.current.moved) return; setDe(el.getBoundingClientRect()); setAberto(i) }

    return (
        <div style={{ position: "relative", width: "100%", ...style }}>
            <style>{`.lada-trilho::-webkit-scrollbar{display:none}.lada-livro:focus-visible,.lada-aba:focus-visible{outline:2px solid #7E6030;outline-offset:4px}`}</style>
            <div role="group" aria-label="Grupos" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                {grupos.map((g) => (
                    <button key={g} className="lada-aba" aria-pressed={grupo === g} onClick={() => ir(g)} style={{ font: `500 15px ${SANS}`, padding: "10px 18px", borderRadius: 999, cursor: "pointer", transition: "background .25s,color .25s", border: `1px solid ${grupo === g ? "#173323" : "rgba(23,51,35,.3)"}`, background: grupo === g ? "#173323" : "transparent", color: grupo === g ? "#F4EFE3" : "#173323" }}>{g}</button>
                ))}
            </div>
            <div ref={trilho} className="lada-trilho"
                onPointerDown={(e) => { if (e.pointerType === "mouse") arr.current = { down: true, x: e.clientX, s: trilho.current!.scrollLeft, moved: false }; else arr.current.moved = false }}
                onPointerMove={(e) => { const a = arr.current; if (!a.down) return; const d = e.clientX - a.x; if (Math.abs(d) > 6) a.moved = true; if (a.moved) trilho.current!.scrollLeft = a.s - d }}
                onPointerUp={() => { arr.current.down = false }} onPointerLeave={() => { arr.current.down = false; setHover(-1) }}
                style={{ display: "flex", alignItems: "flex-end", overflowX: "auto", overflowY: "hidden", scrollbarWidth: "none", padding: "56px 8px 0", height: 496, boxSizing: "border-box", userSelect: "none", WebkitUserSelect: "none", position: "relative" }}>
                {lista.map((p, i) => {
                    const c = CAPAS[i % CAPAS.length], w = 62 + Math.round(num(i, 1) * 26), h = 340 + Math.round(num(i, 2) * 78), on = hover === i, novo = i === 0 || lista[i - 1].group !== p.group
                    const viz = hover >= 0 && !on ? Math.sign(i - hover) * Math.max(0, 9 - Math.abs(i - hover) * 3) : 0
                    return (
                        <div key={p.k} data-grupo={novo ? p.group : undefined} style={{ flex: "none", display: "flex", alignItems: "flex-end", marginLeft: novo && i ? 54 : 0 }}>
                            <button className="lada-livro" aria-label={`Abrir o livro de ${p.name}, ${p.role}`} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(-1)} onFocus={() => setHover(i)} onBlur={() => setHover(-1)}
                                onClick={(e) => abrir(i, e.currentTarget)}
                                style={{
                                    position: "relative", width: w, height: h, marginRight: 3, padding: 0, border: 0, cursor: "pointer", color: c.ink, borderRadius: "3px 3px 1px 1px", opacity: aberto === i ? 0 : 1,
                                    background: `linear-gradient(90deg, rgba(0,0,0,.34), rgba(255,255,255,.13) 22%, rgba(255,255,255,.03) 55%, rgba(0,0,0,.36)), ${c.bg}`,
                                    boxShadow: on ? "0 22px 26px -10px rgba(23,51,35,.45)" : "2px 0 5px rgba(23,51,35,.22)",
                                    transform: !visto ? "translateY(-130px) rotate(-4deg)" : `translate(${viz}px, ${on ? -30 : 0}px) rotate(${on ? -1.2 : 0}deg)`,
                                    transition: `transform .55s cubic-bezier(.2,.8,.2,1) ${visto && hover < 0 ? Math.min(i, 14) * 22 : 0}ms, box-shadow .3s, opacity ${aberto === i ? "0s" : ".2s"}`,
                                }}>
                                <span aria-hidden style={{ position: "absolute", left: 2, right: 2, top: -7, height: 8, background: "repeating-linear-gradient(90deg,#f3ecda 0 2px,#d8cdb2 2px 3px)", clipPath: "polygon(7px 0,calc(100% - 7px) 0,100% 100%,0 100%)" }} />
                                {[18, 24, h - 74, h - 68].map((y) => <span key={y} aria-hidden style={{ position: "absolute", left: 0, right: 0, top: y, height: y === 18 || y === h - 68 ? 2 : 1, background: c.fio, opacity: 0.9 }} />)}
                                <span style={{ position: "absolute", top: 34, bottom: 84, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", writingMode: "vertical-rl", transform: "rotate(180deg)", textAlign: "left" }}>
                                    <span style={{ display: "block", height: "100%" }}>
                                        <span style={{ display: "block", font: `600 ${w > 74 ? 25 : 22}px/1.1 ${SERIF}`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxHeight: "100%" }}>{p.name}</span>
                                        <span style={{ display: "block", font: `500 13px/1.3 ${SANS}`, color: c.fio === "#7E6030" ? "#6b5126" : "#E3C78F", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxHeight: "100%" }}>{p.role}</span>
                                    </span>
                                </span>
                                <span aria-hidden style={{ position: "absolute", bottom: 22, left: 0, right: 0, display: "grid", placeItems: "center" }}>{i % 2 ? <Folha cor={c.fio} size={26} /> : <Espiral cor={c.fio} size={26} />}</span>
                            </button>
                        </div>
                    )
                })}
            </div>
            <div aria-hidden style={{ height: 18, background: "linear-gradient(#34543c,#1d3c29)", borderTop: "2px solid #BF9B5E", boxShadow: "0 26px 34px -18px rgba(23,51,35,.55)" }} />
            {aberto !== null && typeof document !== "undefined" && (
                <Livro key={aberto} p={lista[aberto]} i={aberto} from={de} total={lista.length} onClose={() => setAberto(null)}
                    onGo={(d) => { const n = (aberto + d + lista.length) % lista.length; const el = trilho.current?.querySelectorAll<HTMLElement>(".lada-livro")[n]; el?.scrollIntoView({ block: "nearest", inline: "center" }); setDe(el?.getBoundingClientRect() || null); setAberto(n) }} />
            )}
        </div>
    )
}

const BIO = "[Mini bio de até 300 caracteres: semestre, área de interesse e pesquisa em andamento.]"
const pessoa = (role: string, group: string, name = "[Nome do integrante]") => ({ name, role, group, bio: BIO, lattes: "https://lattes.cnpq.br/", linkedin: "https://www.linkedin.com/" })
addPropertyControls(EstanteLivros, {
    people: {
        type: ControlType.Array, title: "Integrantes",
        control: {
            type: ControlType.Object,
            controls: {
                name: { type: ControlType.String, title: "Nome", defaultValue: "[Nome do integrante]" },
                role: { type: ControlType.String, title: "Cargo", defaultValue: "Membro" },
                group: { type: ControlType.Enum, title: "Grupo", options: GRUPOS, defaultValue: "Membros" },
                photo: { type: ControlType.ResponsiveImage, title: "Foto" },
                bio: { type: ControlType.String, title: "Biografia", displayTextArea: true, defaultValue: BIO },
                lattes: { type: ControlType.Link, title: "Lattes" },
                linkedin: { type: ControlType.Link, title: "LinkedIn" },
            },
        },
        defaultValue: [
            pessoa("Presidente", "Diretoria"), pessoa("Vice-presidente", "Diretoria"), pessoa("Diretor(a) de Pesquisa", "Diretoria"), pessoa("Diretor(a) de Eventos", "Diretoria"),
            pessoa("Conselheiro(a)", "Conselho"), pessoa("Conselheiro(a)", "Conselho"),
            pessoa("Membro", "Membros"), pessoa("Membro", "Membros"), pessoa("Membro", "Membros"), pessoa("Membro", "Membros"), pessoa("Membro", "Membros"),
            pessoa("Orientador(a)", "Professores orientadores", "[Nome do professor]"), pessoa("Orientador(a)", "Professores orientadores", "[Nome do professor]"),
        ],
    },
})
