// Menu de vidro da LADA: cápsula flutuante que refrata o fundo, com uma lente que desliza entre os itens.
// Inspirado no "Optic Glass Navbar" (Framer Marketplace); código próprio, com o selo da LADA.
import * as React from "react"
import { createPortal } from "react-dom"
import * as Framer from "framer"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
interface Item { label: string; link?: string }
interface Props { logo?: { src?: string; alt?: string }; items: Item[]; cta?: Item; entrar?: Item; onParticipar?: () => void; instagram?: string; claras?: string; style?: React.CSSProperties }
const ancora = (l?: string) => (l && l.includes("#") ? l.split("#")[1] : "")
// se o item vier sem link, o destino sai do próprio nome ("Quem Somos" → #quem-somos)
const APELIDOS: Record<string, string> = { "producao-cientifica": "producao" }
const doNome = (n: string) => { const k = n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, "-"); return APELIDOS[k] || k }
const comLink = (i?: Item): Item | undefined => (i ? { ...i, link: i.link || `#${doNome(i.label)}` } : i)

// mapa de refração: só a borda da cápsula entorta o que está atrás, como uma lente
function mapa(w: number, h: number, r: number, borda: number) {
    const c = document.createElement("canvas"); c.width = w; c.height = h
    const x = c.getContext("2d")!, im = x.createImageData(w, h), d = im.data
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const px = i + 0.5 - w / 2, py = j + 0.5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r)
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0), l = Math.hypot(ox, oy), dist = r - (l + Math.min(Math.max(qx, qy), 0))
        let nx = 0, ny = 0
        if (qx > 0 && qy > 0 && l) { nx = (ox / l) * Math.sign(px); ny = (oy / l) * Math.sign(py) } else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py)
        const t = Math.max(0, 1 - dist / borda), f = t * t * (3 - 2 * t), k = (j * w + i) * 4
        d[k] = 128 - nx * f * 127; d[k + 1] = 128 - ny * f * 127; d[k + 2] = 128; d[k + 3] = 255
    }
    x.putImageData(im, 0, 0)
    return c.toDataURL()
}

// passagem entre páginas: anéis de árvore se abrem a partir do clique até cobrir a tela de verde, a mesma cor em que a outra página começa
function aneis(x: number, y: number, depois: () => void) {
    const c = document.createElement("div"); c.style.cssText = "position:fixed;inset:0;z-index:9999;pointer-events:none"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c)
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20, cores = ["#E9C98B", "#2C4934", "#BF9B5E", "#173323"]; let ult: Animation | null = null
    cores.forEach((cor, i) => { const d = document.createElement("div"); d.style.cssText = `position:absolute;inset:0;background:${cor}`; c.appendChild(d); ult = d.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], { duration: 760, delay: [0, 50, 120, 150][i], easing: "cubic-bezier(.66,0,.22,1)", fill: "both" }) })
    const sai = () => { const a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 380, fill: "both" }); a.onfinish = () => c.remove() }
    ult!.onfinish = () => { depois(); sai() }
}
const useRota: () => any = (Framer as any).useRouter || (() => null)
// dentro do Framer a troca de página é feita pelo roteador, sem recarregar; fora dele, pelo endereço
function vaiPara(rotas: any, caminho: string) {
    const r = rotas?.routes && Object.entries(rotas.routes).find(([, v]: any) => v?.path === caminho); if (r && rotas.navigate) rotas.navigate(r[0]); else window.location.href = caminho
}

/**
 * Menu de vidro
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicHeight 96
 */
export default function MenuLada({ logo, items: itens = [], cta: destaque, entrar, onParticipar, instagram, claras = "producao, faca-parte, contato", style }: Props) {
    const items = React.useMemo(() => itens.map((i) => comLink(i)!), [itens]), cta = React.useMemo(() => comLink(destaque), [destaque])
    const participar = (e: React.MouseEvent) => { setAberto(false); if (onParticipar) { e.preventDefault(); onParticipar() } } // abre a ficha de inscrição, quando ligada
    const estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    const raiz = React.useRef<HTMLElement>(null), lista = React.useRef<HTMLDivElement>(null)
    const [w, setW] = React.useState(1200), [aberto, setAberto] = React.useState(false), [ativo, setAtivo] = React.useState(""), [sobre, setSobre] = React.useState(-1)
    const [claro, setClaro] = React.useState(false), [rolou, setRolou] = React.useState(false), [lente, setLente] = React.useState<{ x: number; w: number } | null>(null), [filtro, setFiltro] = React.useState<{ url: string; w: number; h: number } | null>(null)
    const [pronto, setPronto] = React.useState(false)
    const cel = w < 1040
    // navegação do site inteiro: âncoras rolam com suavidade, #quero-participar abre a ficha e /entrar passa pelos anéis
    const abrir = React.useRef(onParticipar); abrir.current = onParticipar
    const rotas = React.useRef<any>(null); rotas.current = useRota()
    React.useEffect(() => {
        if (estatico) return
        let raf = 0; const para = () => cancelAnimationFrame(raf)
        // rola até a seção com aceleração suave e para com o conteúdo enquadrado, não na margem
        const rola = (alvo: HTMLElement) => {
            para(); const H = window.innerHeight, de = window.scrollY, topo = () => {
                const b = alvo.getBoundingClientRect().top + window.scrollY, h = alvo.querySelector<HTMLElement>("h1,h2,h3"); if (!h) return b
                for (let e: HTMLElement | null = h; e && e !== alvo; e = e.parentElement) { if (getComputedStyle(e).position === "sticky") return b; if (e.offsetHeight >= H * 0.86 && e.offsetHeight <= H * 1.15) return Math.min(e.getBoundingClientRect().top + (e.offsetHeight - H) / 2, h.getBoundingClientRect().top - 104) + window.scrollY }
                return Math.max(b, h.getBoundingClientRect().top + window.scrollY - Math.max(130, H * 0.19))
            }
            const D = Math.min(2800, Math.max(900, Math.abs(topo() - de) * 0.8)), t0 = performance.now(), raiz = document.documentElement, antes = raiz.style.scrollBehavior; raiz.style.scrollBehavior = "auto"
            const q = (n: number) => { const u = Math.min(1, (n - t0) / D), k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; window.scrollTo(0, de + (topo() - de) * k); if (u < 1) raf = requestAnimationFrame(q); else { raiz.style.scrollBehavior = antes; alvo.style.outline = "none"; alvo.tabIndex = -1; alvo.focus({ preventScroll: true }) } }
            raf = requestAnimationFrame(q)
        }
        const clique = (e: MouseEvent) => {
            if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null; if (!a || a.target === "_blank" || a.origin !== window.location.origin) return
            const id = decodeURIComponent(a.hash.slice(1)), aqui = a.pathname === window.location.pathname || (a.getAttribute("href") || "")[0] === "#", alvo = id ? document.getElementById(id) : null, segura = () => { e.preventDefault(); e.stopPropagation() }
            if (id === "quero-participar" && abrir.current) { segura(); window.setTimeout(() => abrir.current?.(), 0) } // abre a ficha de inscrição
            else if (alvo && aqui) { segura(); setAberto(false); rola(alvo); try { window.history.replaceState(window.history.state, "", `#${id}`) } catch {} }
            else if (!id && !aqui && a.pathname === "/entrar") { segura(); aneis(e.clientX || innerWidth / 2, e.clientY || 60, () => vaiPara(rotas.current, a.pathname)) }
        }
        for (const ev of ["wheel", "touchstart", "keydown"]) window.addEventListener(ev, para, { passive: true })
        document.addEventListener("click", clique, true)
        let pediu = window.location.hash === "#quero-participar"; try { pediu = pediu || sessionStorage.getItem("lada-ficha") === "1"; sessionStorage.removeItem("lada-ficha") } catch {}
        let t = 0; if (pediu) t = window.setTimeout(() => { window.history.replaceState(window.history.state, "", window.location.pathname); abrir.current?.() }, 1200) // veio da tela de entrada
        return () => { clearTimeout(t); para(); for (const ev of ["wheel", "touchstart", "keydown"]) window.removeEventListener(ev, para); document.removeEventListener("click", clique, true) }
    }, [estatico])
    const links = items.filter((i) => ancora(i.link) !== "inicio")
    const iAtivo = links.findIndex((i) => ancora(i.link) === ativo)
    React.useLayoutEffect(() => {
        const el = raiz.current; if (!el) return
        const m = () => setW(el.offsetWidth); m(); const o = new ResizeObserver(m); o.observe(el); return () => o.disconnect()
    }, [])
    // cápsula: gera o mapa de refração no tamanho exato (Chrome e Edge; nos demais fica o desfoque)
    const vidro = React.useRef<HTMLDivElement>(null)
    React.useEffect(() => {
        setPronto(true); const el = vidro.current; if (!el || estatico) return
        const cr = /Chrom(e|ium)\//.test(navigator.userAgent); if (!cr) return
        const m = () => { const a = Math.round(el.offsetWidth), b = Math.round(el.offsetHeight); if (a > 40 && b > 20) setFiltro({ url: mapa(a, b, Math.min(b / 2, 34), 20), w: a, h: b }) }
        m(); let t: any; const o = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(m, 120) }); o.observe(el); return () => { o.disconnect(); clearTimeout(t) }
    }, [cel])
    // item da vez e tom do vidro conforme a seção
    React.useEffect(() => {
        if (estatico) return
        const cl = claras.split(",").map((s) => s.trim()); let raf = 0
        const ids = ["inicio", ...items.map((i) => ancora(i.link)), ancora(cta?.link)].filter((v, i, a) => v && a.indexOf(v) === i)
        const ve = () => { raf = 0; const meio = window.innerHeight * 0.42; let at = "", tom = ""; let mt = -1e9, mm = -1e9
            for (const id of ids) { const e = document.getElementById(id); if (!e) continue; const t = e.getBoundingClientRect().top; if (t <= meio && t > mt) { mt = t; at = id } if (t <= 60 && t > mm) { mm = t; tom = id } }
            setAtivo(at); setClaro(cl.includes(tom)); setRolou(window.scrollY > window.innerHeight * 0.9) }
        const ag = () => { if (!raf) raf = requestAnimationFrame(ve) }
        ve(); window.addEventListener("scroll", ag, { passive: true }); window.addEventListener("resize", ag)
        return () => { window.removeEventListener("scroll", ag); window.removeEventListener("resize", ag); cancelAnimationFrame(raf) }
    }, [items, claras, cta])
    // lente desliza até o item apontado ou ativo
    const foco = sobre >= 0 ? sobre : iAtivo
    React.useLayoutEffect(() => {
        const e = lista.current?.querySelectorAll<HTMLElement>("a")[foco]
        setLente(foco >= 0 && e ? { x: e.offsetLeft, w: e.offsetWidth } : null)
    }, [foco, w, pronto])
    React.useEffect(() => {
        if (!aberto) return
        const k = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false), o = document.documentElement.style.overflow
        document.documentElement.style.overflow = "hidden"; window.addEventListener("keydown", k)
        return () => { document.documentElement.style.overflow = o; window.removeEventListener("keydown", k) }
    }, [aberto])
    const tinta = claro ? "rgba(16,38,26,.74)" : "rgba(16,38,26,.4)"
    const bf = filtro ? `url(#lada-vidro) blur(3px) saturate(1.35)` : "blur(18px) saturate(1.35)"
    const selo = <span style={{ width: 42, height: 42, borderRadius: "50%", overflow: "hidden", flex: "none", boxShadow: "0 0 0 1px rgba(227,200,143,.55), 0 4px 12px rgba(0,0,0,.28)", background: "#173323" }}>{logo?.src && <img src={logo.src} alt="" width={42} height={42} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />}</span>
    return (
        <nav ref={raiz} aria-label="Principal" className="lada-menu" style={{ position: "relative", width: "100%", height: "100%", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: cel ? "12px 14px" : "18px 24px", boxSizing: "border-box", pointerEvents: "none", ...style }}>
            <style>{`
.lada-menu a,.lada-menu button,.lada-gaveta a,.lada-gaveta button{-webkit-tap-highlight-color:transparent}
.lada-menu a:focus-visible,.lada-menu button:focus-visible,.lada-gaveta a:focus-visible,.lada-gaveta button:focus-visible,.lada-topo:focus-visible{outline:2px solid #E3C78F;outline-offset:3px}
.lada-cta{position:relative;overflow:hidden;transition:transform .2s cubic-bezier(.2,.7,.2,1),filter .2s}.lada-cta:hover{filter:brightness(1.07)}.lada-cta:active{transform:scale(.97)}
.lada-gaveta a.gr{transition:color .2s,padding .25s cubic-bezier(.2,.7,.2,1)}.lada-gaveta a.gr:hover{color:#E3C78F;padding-left:10px}
.lada-topo{transition:opacity .25s,background .2s}.lada-topo:hover{background:rgba(16,38,26,.85)!important}`}</style>
            {filtro && (
                <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
                    <filter id="lada-vidro" x="0" y="0" width={filtro.w} height={filtro.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                        <feImage href={filtro.url} x="0" y="0" width={filtro.w} height={filtro.h} result="m" preserveAspectRatio="none" />
                        <feDisplacementMap in="SourceGraphic" in2="m" scale="46" xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                </svg>
            )}
            <div style={{ position: "relative", display: "flex", alignItems: "center", gap: cel ? 10 : 22, width: cel ? "100%" : "auto", height: 62, padding: "0 9px 0 10px", boxSizing: "border-box", pointerEvents: "auto" }}>
                <div ref={vidro} aria-hidden style={{ position: "absolute", inset: 0, borderRadius: 34, WebkitBackdropFilter: "blur(18px) saturate(1.35)", backdropFilter: bf, background: `linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 42%,rgba(255,255,255,.07)),${tinta}`, boxShadow: "inset 0 1px 0 rgba(255,255,255,.42),inset 0 -1px 0 rgba(255,255,255,.14),inset 1px 0 0 rgba(255,255,255,.12),inset -1px 0 0 rgba(255,255,255,.12),0 14px 38px -12px rgba(4,14,8,.55)", transition: "background .5s" }} />
                <a href="#inicio" aria-label="LADA, ir para o início" style={{ position: "relative", display: "flex", alignItems: "center", gap: 11, textDecoration: "none", color: "#F4EFE3", paddingRight: 4 }}>
                    {selo}<span style={{ font: `600 25px/1 ${SERIF}`, letterSpacing: ".03em" }}>LADA</span>
                </a>
                {!cel && (
                    <div ref={lista} onMouseLeave={() => setSobre(-1)} style={{ position: "relative", display: "flex", alignItems: "center" }}>
                        <span aria-hidden style={{ position: "absolute", left: 0, top: "50%", height: 42, marginTop: -21, width: lente ? lente.w : 60, transform: `translateX(${lente ? lente.x : 0}px)`, opacity: lente ? 1 : 0, borderRadius: 21, background: "linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,.08) 55%,rgba(255,255,255,.18))", boxShadow: "inset 0 1px 1px rgba(255,255,255,.7),inset 0 -1px 1px rgba(255,255,255,.28),inset 0 0 12px rgba(255,255,255,.1),0 4px 14px rgba(0,0,0,.2)", transition: "transform .5s cubic-bezier(.3,1.35,.5,1),width .4s cubic-bezier(.3,1.2,.5,1),opacity .25s" }} />
                        {links.map((i, n) => (
                            <a key={n} href={i.link} onMouseEnter={() => setSobre(n)} onFocus={() => setSobre(n)} onBlur={() => setSobre(-1)} aria-current={iAtivo === n ? "location" : undefined}
                                style={{ position: "relative", font: `500 16px/42px ${SANS}`, color: "#F4EFE3", textDecoration: "none", padding: "0 16px", whiteSpace: "nowrap", textShadow: "0 1px 8px rgba(8,20,13,.45)" }}>{i.label}</a>
                        ))}
                    </div>
                )}
                {cel && <span style={{ flex: 1 }} />}
                {!cel && entrar?.label && <a href={entrar.link || "/entrar"} className="lada-ent" style={{ position: "relative", zIndex: 1, font: `500 16px/40px ${SANS}`, color: "#F4EFE3", textDecoration: "none", padding: "0 20px", margin: "0 10px 0 6px", borderRadius: 22, border: "1px solid rgba(243,223,174,.62)", transition: "background .3s,border-color .3s", whiteSpace: "nowrap", textShadow: "0 1px 8px rgba(8,20,13,.45)" }}>{entrar.label}</a>}
                {cta && <a className="lada-cta" href={cta.link} onClick={participar} style={{ font: `600 16px/44px ${SANS}`, padding: cel ? "0 18px" : "0 24px", borderRadius: 24, color: "#10261A", textDecoration: "none", whiteSpace: "nowrap", background: "linear-gradient(180deg,#F3DFAE,#D9B574 52%,#C6A062)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.75),inset 0 -2px 3px rgba(94,60,20,.28),0 6px 16px -6px rgba(0,0,0,.5)" }}>{cta.label}</a>}
                {cel && (
                    <button type="button" onClick={() => setAberto(true)} aria-label="Abrir menu" aria-expanded={aberto} style={{ position: "relative", width: 44, height: 44, borderRadius: "50%", border: 0, background: "rgba(255,255,255,.12)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.4)", color: "#F4EFE3", display: "grid", placeItems: "center", cursor: "pointer" }}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M3 6.5h14M3 13.5h14" /></svg>
                    </button>
                )}
            </div>
            {pronto && !estatico && createPortal(
                <>
                    {aberto && (
                        <div className="lada-gaveta" role="dialog" aria-modal="true" aria-label="Menu" style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(12,29,20,.82)", WebkitBackdropFilter: "blur(24px)", backdropFilter: "blur(24px)", color: "#F4EFE3", display: "flex", flexDirection: "column", padding: "14px 22px 28px", overflowY: "auto" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 60 }}>
                                <span style={{ display: "flex", alignItems: "center", gap: 11, font: `600 25px/1 ${SERIF}` }}>{selo}LADA</span>
                                <button type="button" autoFocus onClick={() => setAberto(false)} aria-label="Fechar menu" style={{ width: 46, height: 46, borderRadius: "50%", border: "1px solid rgba(244,239,227,.35)", background: "transparent", color: "inherit", display: "grid", placeItems: "center", cursor: "pointer" }}><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="m3 3 12 12M15 3 3 15" /></svg></button>
                            </div>
                            <div style={{ margin: "auto 0", padding: "20px 0" }}>{links.map((i, n) => <a key={n} className="gr" href={i.link} onClick={() => setAberto(false)} style={{ display: "block", font: `500 clamp(34px,9.4vw,46px)/1.36 ${SERIF}`, color: iAtivo === n ? "#E3C78F" : "#F4EFE3", textDecoration: "none" }}>{i.label}</a>)}</div>
                            <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
                                {cta && <a href={cta.link} onClick={participar} style={{ font: `600 17px/50px ${SANS}`, padding: "0 28px", borderRadius: 26, color: "#10261A", background: "#E3C78F", textDecoration: "none" }}>{cta.label}</a>}
                                {entrar?.label && <a href={entrar.link || "/entrar"} style={{ font: `500 17px ${SANS}`, color: "#F4EFE3", textUnderlineOffset: 5 }}>{entrar.label}</a>}
                                {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" style={{ font: `500 17px ${SANS}`, color: "#F4EFE3", textUnderlineOffset: 5 }}>Instagram</a>}
                            </div>
                        </div>
                    )}
                    <a href="#inicio" className="lada-topo" aria-label="Voltar ao topo" title="Voltar ao topo" style={{ position: "fixed", right: 18, bottom: 70, zIndex: 31, width: 44, height: 44, borderRadius: "50%", display: "grid", placeItems: "center", background: "rgba(16,38,26,.5)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)", border: "1px solid rgba(244,239,227,.28)", color: "#F4EFE3", opacity: rolou ? 0.85 : 0, pointerEvents: rolou ? "auto" : "none", visibility: rolou ? "visible" : "hidden" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg></a>
                </>,
                document.body
            )}
        </nav>
    )
}

const item = { label: { type: ControlType.String, title: "Nome", defaultValue: "Item" }, link: { type: ControlType.Link, title: "Link" } } as const
const it = (label: string, id: string) => ({ label, link: `/#${id}` })
MenuLada.displayName = "Menu de vidro"
addPropertyControls(MenuLada, {
    logo: { type: ControlType.ResponsiveImage, title: "Selo" },
    items: { type: ControlType.Array, title: "Itens", control: { type: ControlType.Object, controls: item }, defaultValue: [it("A Liga", "a-liga"), it("Quem Somos", "quem-somos"), it("Produção", "producao"), it("Eventos", "eventos"), it("Agenda", "agenda"), it("Contato", "contato")] },
    cta: { type: ControlType.Object, title: "Destaque", controls: item, defaultValue: it("Faça parte", "faca-parte") },
    entrar: { type: ControlType.Object, title: "Entrar", controls: item, defaultValue: { label: "Entrar", link: "/entrar" } },
    onParticipar: { type: ControlType.EventHandler },
    instagram: { type: ControlType.Link, title: "Instagram" },
    claras: { type: ControlType.String, title: "Seções claras", defaultValue: "producao, faca-parte, contato", description: "IDs em que o vidro escurece para o texto continuar legível." },
})
