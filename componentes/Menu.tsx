// Menu fixo da LADA: rolagem suave, item ativo sublinhado, tela cheia no celular e botão de voltar ao topo.
import * as React from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const PADRAO = [["Início", "inicio"], ["A Liga", "a-liga"], ["Quem Somos", "quem-somos"], ["Produção Científica", "producao"], ["Eventos", "eventos"], ["Agenda", "agenda"], ["Contato", "contato"]].map(([label, id]) => ({ label, id }))
const CTA = { label: "Faça parte", id: "faca-parte" }
interface Item { label: string; id: string }
interface Props { logo?: { src?: string }; items: Item[]; cta: Item; instagram?: string; dark: string; style?: React.CSSProperties }

/**
 * Menu LADA
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function MenuLada({ logo, items = PADRAO, cta = CTA, instagram, dark = "", style }: Props) {
    const raiz = React.useRef<HTMLDivElement>(null)
    const [w, setW] = React.useState(1200), [ativo, setAtivo] = React.useState(items[0]?.id || ""), [topo, setTopo] = React.useState(true), [aberto, setAberto] = React.useState(false), [pronto, setPronto] = React.useState(false)
    const vivo = RenderTarget.current() !== RenderTarget.canvas
    const todos = [...items, cta].filter(Boolean)
    const escuros = dark.split(",").map((s) => s.trim())
    const claro = !topo && !escuros.includes(ativo)

    React.useEffect(() => {
        setPronto(true); const el = raiz.current; if (!el) return
        const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); ro.observe(el)
        if (!vivo) return () => ro.disconnect()
        const ler = () => {
            setTopo(window.scrollY < 40); let a = todos[0]?.id
            todos.map((t) => ({ id: t.id, y: document.getElementById(t.id)?.getBoundingClientRect().top ?? 1e9 })).sort((p, q) => p.y - q.y).forEach((s) => { if (s.y < window.innerHeight * 0.4) a = s.id })
            if (window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 8 && document.getElementById("contato")) a = "contato"
            setAtivo(a)
        }
        let r = 0; const f = () => { if (!r) r = requestAnimationFrame(() => { r = 0; ler() }) }
        ler(); window.addEventListener("scroll", f, { passive: true }); window.addEventListener("resize", f)
        return () => { ro.disconnect(); cancelAnimationFrame(r); window.removeEventListener("scroll", f); window.removeEventListener("resize", f) }
    }, [items, cta, vivo])
    React.useEffect(() => {
        if (!aberto) return
        const o = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"
        const k = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false); window.addEventListener("keydown", k)
        return () => { document.documentElement.style.overflow = o; window.removeEventListener("keydown", k) }
    }, [aberto])

    const ir = (e: React.MouseEvent, id: string) => {
        const n = document.getElementById(id); if (!n || !vivo) return
        e.preventDefault(); setAberto(false); document.documentElement.style.overflow = ""
        const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        window.scrollTo({ top: id === items[0]?.id ? 0 : n.getBoundingClientRect().top + window.scrollY - (raiz.current?.offsetHeight || 76) + 1, behavior: calmo ? "auto" : "smooth" })
        history.replaceState(null, "", `#${id}`)
    }
    const cor = claro || aberto === false && claro ? "#173323" : "#F4EFE3", mob = w < 1080
    const insta = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17" cy="7" r=".9" fill="currentColor" /></svg>
    const marca = (
        <a href={`#${items[0]?.id}`} onClick={(e) => ir(e, items[0]?.id)} aria-label="LADA, início" style={{ display: "flex", alignItems: "center", gap: 12, color: "inherit", textDecoration: "none" }}>
            {logo?.src && <img src={logo.src} alt="" width={48} height={48} style={{ display: "block", borderRadius: 99 }} />}
            <span style={{ font: `600 28px/1 ${SERIF}`, letterSpacing: ".14em" }}>LADA</span>
        </a>
    )
    return (
        <div ref={raiz} style={{ width: "100%", height: "100%", ...style }}>
            <style>{`.lada-m a:focus-visible,.lada-m button:focus-visible{outline:2px solid #BF9B5E;outline-offset:4px}.lada-l::after{content:"";position:absolute;left:0;right:0;bottom:2px;height:2px;background:#7AA45E;transform:scaleX(0);transform-origin:left;transition:transform .35s cubic-bezier(.2,.8,.2,1)}.lada-l[aria-current]::after,.lada-l:hover::after{transform:scaleX(1)}`}</style>
            <nav className="lada-m" aria-label="Principal" style={{ height: "100%", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, padding: mob ? "0 16px" : "0 40px", color: cor, background: topo ? "transparent" : claro ? "rgba(244,239,227,.95)" : "rgba(19,43,29,.94)", transition: "background .35s,color .35s", borderBottom: `1px solid ${topo ? "transparent" : claro ? "rgba(23,51,35,.14)" : "rgba(191,155,94,.28)"}` }}>
                {marca}
                {!mob && <div style={{ display: "flex", alignItems: "center", gap: w < 1240 ? 20 : 28 }}>
                    {items.map((i) => <a key={i.id} className="lada-l" aria-current={ativo === i.id ? "true" : undefined} href={`#${i.id}`} onClick={(e) => ir(e, i.id)} style={{ position: "relative", font: `500 16px/44px ${SANS}`, color: "inherit", textDecoration: "none", whiteSpace: "nowrap" }}>{i.label}</a>)}
                </div>}
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {!mob && instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram da LADA" style={{ width: 44, height: 44, display: "grid", placeItems: "center", color: "inherit" }}>{insta}</a>}
                    {cta && w > 420 && <a href={`#${cta.id}`} onClick={(e) => ir(e, cta.id)} style={{ font: `500 16px/44px ${SANS}`, padding: "0 22px", borderRadius: 99, background: claro ? "#173323" : "#F4EFE3", color: claro ? "#F4EFE3" : "#173323", textDecoration: "none", whiteSpace: "nowrap", transition: "background .35s,color .35s" }}>{cta.label}</a>}
                    {mob && <button aria-label="Abrir menu" aria-expanded={aberto} onClick={() => setAberto(true)} style={{ width: 48, height: 48, border: 0, background: "transparent", color: "inherit", cursor: "pointer", display: "grid", placeItems: "center" }}><svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M3 8h18M3 16h18" /></svg></button>}
                </div>
            </nav>
            {pronto && vivo && createPortal(<>
                <a href={`#${items[0]?.id}`} onClick={(e) => ir(e, items[0]?.id)} aria-label="Voltar ao topo" tabIndex={topo ? -1 : 0} style={{ position: "fixed", right: 20, bottom: 20, zIndex: 60, width: 52, height: 52, borderRadius: 99, background: "#7AA45E", color: "#10261a", display: "grid", placeItems: "center", opacity: topo ? 0 : 1, transform: `translateY(${topo ? 16 : 0}px)`, pointerEvents: topo ? "none" : "auto", transition: "opacity .3s,transform .3s" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M6 11l6-6 6 6" /></svg></a>
                {aberto && <div className="lada-m" role="dialog" aria-modal="true" aria-label="Menu" style={{ position: "fixed", inset: 0, zIndex: 900, background: "#173323", color: "#F4EFE3", padding: "14px 16px 28px", display: "flex", flexDirection: "column", overflowY: "auto" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>{marca}<button autoFocus aria-label="Fechar menu" onClick={() => setAberto(false)} style={{ width: 48, height: 48, border: 0, background: "transparent", color: "inherit", font: `300 34px/1 ${SANS}`, cursor: "pointer" }}>×</button></div>
                    <div style={{ margin: "26px 0" }}>{items.map((i) => <a key={i.id} href={`#${i.id}`} onClick={(e) => ir(e, i.id)} style={{ display: "block", font: `500 31px/1 ${SERIF}`, color: ativo === i.id ? "#E3C78F" : "inherit", textDecoration: "none", padding: "15px 0", borderBottom: "1px solid rgba(244,239,227,.16)" }}>{i.label}</a>)}</div>
                    {cta && <a href={`#${cta.id}`} onClick={(e) => ir(e, cta.id)} style={{ font: `500 18px/56px ${SANS}`, textAlign: "center", borderRadius: 99, background: "#F4EFE3", color: "#173323", textDecoration: "none" }}>{cta.label}</a>}
                    {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "center", font: `400 16px/56px ${SANS}`, color: "inherit", textDecoration: "none" }}>{insta} Instagram</a>}
                </div>}
            </>, document.body)}
        </div>
    )
}

const it = (label: string, id: string) => ({ label, id })
const item: any = { label: { type: ControlType.String, title: "Nome" }, id: { type: ControlType.String, title: "ID da seção" } }
addPropertyControls(MenuLada, {
    logo: { type: ControlType.ResponsiveImage, title: "Selo" },
    items: { type: ControlType.Array, title: "Itens", control: { type: ControlType.Object, controls: item }, defaultValue: [it("Início", "inicio"), it("A Liga", "a-liga"), it("Quem Somos", "quem-somos"), it("Produção Científica", "producao"), it("Eventos", "eventos"), it("Agenda", "agenda"), it("Contato", "contato")] },
    cta: { type: ControlType.Object, title: "Destaque", controls: item, defaultValue: it("Faça parte", "faca-parte") },
    instagram: { type: ControlType.Link, title: "Instagram" },
    dark: { type: ControlType.String, title: "Seções escuras", defaultValue: "inicio, eventos, agenda, contato", description: "IDs em que o menu fica escuro" },
})
