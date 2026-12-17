// Acervo da LADA: um lugar para pesquisar tudo o que a Liga publica. Busca por título, autor, tema ou palavra do resumo, com filtros
// que mostram quantas publicações há em cada opção. Ao escolher um resultado, o exemplar sai da estante com a ficha, o PDF e a citação em ABNT.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const CAPAS = "https://framerusercontent.com/images/e1TA6WVPAE2vCmfR0WkJdMtw9Y0.webp" // 12 encadernações em tecido e couro, 4 por linha
const TIPOS = ["Artigo", "Revista LADA", "Obra coletiva", "Anais de evento"]
const PLURAL: Record<string, string> = { Artigo: "Artigos", "Revista LADA": "Revista LADA", "Obra coletiva": "Obras coletivas", "Anais de evento": "Anais de evento" }
const PANO: Record<string, { c: number; tinta: string }> = { Artigo: { c: 5, tinta: "#24392B" }, "Obra coletiva": { c: 0, tinta: "#EAD7A6" }, "Anais de evento": { c: 1, tinta: "#F0D9AE" }, "Revista LADA": { c: 9, tinta: "#F4EFE3" } }
interface Foto { src?: string; srcSet?: string; alt?: string }
interface Item { title: string; authors: string; kind: string; theme: string; year: string; abstract?: string; where?: string; words?: string; current?: boolean; cover?: Foto; file?: string; link?: string; citation?: string }
interface Props { titulo: string; apoio: string; items: Item[]; capa?: Foto; chamada: string; chamadaBotao: string; chamadaLink: string; porVez: number; style?: React.CSSProperties }

const limpa = (s: string) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
const palheiro = (i: Item) => limpa([i.title, i.authors, i.theme, i.kind, PLURAL[i.kind], i.year, i.abstract, i.words, i.where].filter(Boolean).join(" "))
/** Destaca no texto o que foi digitado, sem se importar com acento ou maiúscula. */
function Marca({ t, termos }: { t: string; termos: string[] }) {
    if (!termos.length || !t) return <>{t}</>
    let n = ""; const mapa: number[] = []; for (let i = 0; i < t.length; i++) for (const c of limpa(t[i])) { n += c; mapa.push(i) }
    const dentro = new Uint8Array(t.length); termos.forEach((p) => { for (let k = n.indexOf(p); k >= 0; k = n.indexOf(p, k + p.length)) for (let j = mapa[k]; j <= mapa[k + p.length - 1]; j++) dentro[j] = 1 })
    const o: React.ReactNode[] = []; for (let i = 0; i < t.length; ) { let j = i; while (j < t.length && dentro[j] === dentro[i]) j++; o.push(dentro[i] ? <mark key={i}>{t.slice(i, j)}</mark> : t.slice(i, j)); i = j } return <>{o}</>
}

// ---------- citação em ABNT (NBR 6023) ----------
const MES = ["jan.", "fev.", "mar.", "abr.", "maio", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."]
function autoria(a: string) {
    const s = (a || "").replace(/^organiza[çc][ãa]o:\s*/i, "").trim(); if (!s) return ""; if (/^[A-ZÀ-Ý' -]{2,},/.test(s)) return s
    return s.split(/\s*;\s*|\s+e\s+|\s*,\s*/).filter(Boolean).map((n) => { if (n[0] === "[") return n; const p = n.split(/\s+/); if (p.length < 2) return n.toUpperCase(); const k = /^(filho|neto|j[uú]nior|sobrinho)$/i.test(p[p.length - 1]) && p.length > 2 ? 2 : 1; return `${p.slice(-k).join(" ").toUpperCase()}, ${p.slice(0, -k).join(" ")}` }).join("; ")
}
/** Devolve a referência com o destaque em negrito, para colar pronta no trabalho. */
function citar(i: Item): { txt: string; html: string } {
    const fim = (s: string) => (/[.!?]$/.test(s) ? s : s + "."), b = (s: string) => `\u0001${s}\u0002`, it = (s: string) => `\u0003${s}\u0004`; let r = i.citation || ""
    if (!r) {
        const a = autoria(i.authors), org = /^organiza/i.test(i.authors || "") || i.kind === "Obra coletiva", onde = i.where ? `${i.where.replace(/[.,]\s*$/, "")}, ` : "", url = i.file || i.link, d = new Date()
        if (i.kind === "Revista LADA") r = `${b("REVISTA LADA")}. São Paulo: Liga Acadêmica de Direito Ambiental da PUC-SP, ${onde}${i.year}.`
        else if (i.kind === "Obra coletiva") r = `${a}${org ? " (org.)" : ""}. ${b(i.title)}. São Paulo: LADA, ${i.year}.`
        else if (i.kind === "Anais de evento") r = `${fim(a)} ${fim(i.title)} ${it("In")}: ${(i.where || "[nome do evento]").toUpperCase()}, ${i.year}, São Paulo. ${b("Anais [...]")}. São Paulo: LADA, ${i.year}.`
        else r = `${fim(a)} ${fim(i.title)} ${b("Revista LADA")}, São Paulo, ${onde}${i.year}.`
        if (url) r += ` Disponível em: ${url}. Acesso em: ${d.getDate()} ${MES[d.getMonth()]} ${d.getFullYear()}.`
    }
    const seguro = r.replace(/&/g, "&amp;").replace(/</g, "&lt;"); return { txt: r.replace(/[\u0001-\u0004]/g, ""), html: seguro.replace(/\u0001/g, "<strong>").replace(/\u0002/g, "</strong>").replace(/\u0003/g, "<em>").replace(/\u0004/g, "</em>") }
}

// ---------- o exemplar ----------
const pano = (kind: string): React.CSSProperties => { const c = (PANO[kind] || PANO.Artigo).c; return { backgroundImage: `url("${CAPAS}")`, backgroundSize: "400% 300%", backgroundPosition: `${((c % 4) / 3) * 100}% ${(Math.floor(c / 4) / 2) * 100}%` } }
function Capa({ it, capa }: { it: Item; capa?: Foto }) {
    const f = it.cover?.src ? it.cover : it.kind === "Revista LADA" ? capa : undefined, t = it.title.length, ed = it.title.replace(/^revista lada,?\s*/i, ""), corpo = t < 34 ? 2.35 : t < 70 ? 1.9 : t < 120 ? 1.55 : 1.3
    if (f?.src) return (
        <div className="ac-ft"><img src={f.src} srcSet={f.srcSet} sizes="320px" alt="" />{!it.cover?.src && <><b>Revista LADA</b><div><strong>{it.theme || it.title}</strong><span>{ed ? ed[0].toUpperCase() + ed.slice(1) : it.year}</span><span>PUC-SP</span></div></>}</div>
    )
    return <div className="ac-pn" style={{ ...pano(it.kind), color: (PANO[it.kind] || PANO.Artigo).tinta }}><span>LADA</span><strong style={{ fontSize: corpo + "em" }}>{it.title}</strong><em>{it.authors}</em><i>{it.kind}<u>{it.year}</u></i></div>
}
function Exemplar({ it, capa, classe }: { it: Item; capa?: Foto; classe: string }) {
    const gira = (e: React.PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.style; s.setProperty("--ry", `${-16 + ((e.clientX - r.left) / r.width) * 10}deg`); s.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 7}deg`) }
    return (
        <div className={"ac-ex " + classe} aria-hidden onPointerMove={gira} onPointerLeave={(e) => { e.currentTarget.style.setProperty("--ry", "-16deg"); e.currentTarget.style.setProperty("--rx", "0deg") }}>
            <div className="ac-gi">
                <div className="ac-so" />
                {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="ac-fo" style={{ background: i % 2 ? "#e9e3d4" : "#fbf8f0", transform: `translate3d(${(5 - i) * 1.1}px,${(5 - i) * 0.5}px,${-12 + i * 2}px)` }} />)}
                <div className="ac-ro"><em>{it.authors}</em><strong>{it.title}</strong><span>Liga Acadêmica de Direito Ambiental da PUC-SP</span><span>São Paulo, {it.year}</span></div>
                <div className="ac-cp"><div className="ac-fr"><Capa it={it} capa={capa} /><div className="ac-lo" /></div><div className="ac-ve" /></div>
            </div>
        </div>
    )
}

/**
 * Acervo
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Acervo({ titulo = "Pesquise o que a Liga publica.", apoio = "", items = [], capa, chamada = "", chamadaBotao = "", chamadaLink = "", porVez = 8, style }: Props) {
    const raiz = React.useRef<HTMLDivElement>(null), campo = React.useRef<HTMLInputElement>(null), [W, setW] = React.useState(1300)
    const [q, setQ] = React.useState(""), [tipo, setTipo] = React.useState(""), [tema, setTema] = React.useState(""), [ano, setAno] = React.useState(""), [ordem, setOrdem] = React.useState("novas"), [ate, setAte] = React.useState(porVez)
    const [escolha, setEscolha] = React.useState<number | null>(null), [saindo, setSaindo] = React.useState<number | null>(null), [copiado, setCopiado] = React.useState(false), [filtros, setFiltros] = React.useState(false)
    const amplo = W >= 980
    React.useLayoutEffect(() => { const e = raiz.current; if (!e) return; const m = () => setW(e.offsetWidth || 1300); m(); const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect() }, [])
    // a tecla / leva direto para a busca quando o acervo está na tela
    React.useEffect(() => { const f = (e: KeyboardEvent) => { const a = document.activeElement as HTMLElement | null, b = raiz.current?.getBoundingClientRect(); if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || !b || b.bottom < 0 || b.top > window.innerHeight || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || a?.isContentEditable) return; e.preventDefault(); campo.current?.focus({ preventScroll: b.top < 0 }) }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f) }, [])
    const busca = React.useMemo(() => items.map(palheiro), [items]), termos = React.useMemo(() => limpa(q).split(/\s+/).filter(Boolean), [q])
    const passa = (i: number, fora = "") => { const it = items[i]; return (fora === "tipo" || !tipo || it.kind === tipo) && (fora === "tema" || !tema || it.theme === tema) && (fora === "ano" || !ano || it.year === ano) && termos.every((t) => busca[i].includes(t)) }
    const opcoes = (k: "kind" | "theme" | "year", fora: string, ord: (a: string, b: string) => number) => [...new Set(items.map((i) => i[k]).filter(Boolean))].sort(ord).map((v) => ({ v, n: items.filter((it, i) => it[k] === v && passa(i, fora)).length }))
    const tipos = opcoes("kind", "tipo", (a, b) => TIPOS.indexOf(a) - TIPOS.indexOf(b)), temas = opcoes("theme", "tema", (a, b) => Number(a[0] === "[") - Number(b[0] === "[") || a.localeCompare(b, "pt")), anos = opcoes("year", "ano", (a, b) => b.localeCompare(a))
    const achados = items.map((_, i) => i).filter((i) => passa(i)).sort((a, b) => { const A = items[a], B = items[b]; if (ordem === "titulo") return A.title.replace(/^\W+/, "").localeCompare(B.title.replace(/^\W+/, ""), "pt"); const d = ordem === "novas" ? (B.year || "").localeCompare(A.year || "") : (A.year || "").localeCompare(B.year || ""); return d || Number(!!B.current) - Number(!!A.current) || a - b })
    const padrao = achados.find((i) => items[i].current) ?? achados[0] ?? null, sel = escolha !== null && achados.includes(escolha) ? escolha : amplo ? padrao : null
    const antes = React.useRef<number | null>(sel); React.useEffect(() => { if (antes.current === sel) return; setSaindo(antes.current); antes.current = sel; setCopiado(false); const t = setTimeout(() => setSaindo(null), 620); return () => clearTimeout(t) }, [sel])
    React.useEffect(() => setAte(porVez), [q, tipo, tema, ano, porVez])
    const ativos = [tipo, tema, ano].filter(Boolean).length, limpar = () => { setQ(""); setTipo(""); setTema(""); setAno(""); campo.current?.focus() }, vistos = achados.slice(0, ate), conta = (n: number) => (n === 1 ? "1 publicação" : n ? `${n} publicações` : "Nenhuma publicação ainda")
    const copiar = async (it: Item) => { const c = citar(it); try { if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([c.txt], { type: "text/plain" }), "text/html": new Blob([c.html], { type: "text/html" }) })]); else await navigator.clipboard.writeText(c.txt) } catch { try { await navigator.clipboard.writeText(c.txt) } catch { return } } setCopiado(true); setTimeout(() => setCopiado(false), 2400) }
    const anda = (e: React.KeyboardEvent) => { const bs = Array.from(raiz.current?.querySelectorAll<HTMLElement>(".ac-li") || []), k = bs.indexOf(document.activeElement as HTMLElement); if (e.key === "ArrowDown" && bs.length) { e.preventDefault(); bs[Math.min(bs.length - 1, k + 1)].focus() } else if (e.key === "ArrowUp" && k >= 0) { e.preventDefault(); k ? bs[k - 1].focus() : campo.current?.focus() } else if (e.key === "Escape" && q) { e.preventDefault(); setQ("") } }
    const vai = (e: React.MouseEvent) => { if (chamadaLink[0] !== "#") return; const a = document.getElementById(chamadaLink.slice(1)); if (a) { e.preventDefault(); a.scrollIntoView({ behavior: "smooth" }) } }

    const grupo = (nome: string, ops: { v: string; n: number }[], atual: string, muda: (v: string) => void, rotulo = (v: string) => v) => ops.length > 0 && (
        <div className="ac-gr" role="group" aria-label={nome}><span>{nome}</span><div>{ops.map(({ v, n }) => <button key={v} type="button" className="ac-op" aria-pressed={atual === v} disabled={!n && atual !== v} onClick={() => muda(atual === v ? "" : v)}>{rotulo(v)}<small>{n}</small></button>)}</div></div>
    )
    const ficha = (i: number) => { const it = items[i], href = it.file || it.link, c = citar(it); return (
        <div className="ac-fi" key={i}>
            {it.current && <p className="ac-at">Edição atual</p>}
            <h3>{it.title}</h3>
            <p className="ac-au">{it.authors}</p>
            <p className="ac-me">{[it.kind, it.theme, it.where, it.year].filter(Boolean).join(", ")}</p>
            {it.abstract && <p className="ac-re">{it.abstract}</p>}
            <div className="ac-ac">{href ? <a className="ac-bt" href={href} target="_blank" rel="noopener noreferrer">Ler publicação</a> : <span className="ac-se">PDF em breve</span>}</div>
            <div className="ac-ci"><span>Como citar (ABNT)</span><p dangerouslySetInnerHTML={{ __html: c.html }} /><button type="button" onClick={() => copiar(it)}>{copiado ? "Citação copiada" : "Copiar citação"}</button></div>
        </div>
    ) }
    return (
        <div ref={raiz} className={"lada-ac " + (amplo ? "amplo" : W >= 600 ? "estreito medio" : "estreito")} onKeyDown={anda} style={{ width: "100%", color: "#173323", ["--w" as any]: W + "px", ...style }}>
            <style>{CSS}</style>
            <div className="ac-to"><h2>{titulo}</h2>{apoio && <p>{apoio}</p>}</div>
            <form role="search" onSubmit={(e) => { e.preventDefault(); (raiz.current?.querySelector(".ac-li") as HTMLElement | null)?.focus() }}>
                <label className="ac-bu">
                    <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
                    <span className="ac-vh">Buscar no acervo da LADA</span>
                    <input ref={campo} type="search" enterKeyHint="search" autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Título, autor ou tema" />
                    {q ? <button type="button" onClick={() => { setQ(""); campo.current?.focus() }}>Limpar</button> : amplo && <kbd aria-hidden title="Aperte / para buscar">/</kbd>}
                </label>
            </form>
            {!amplo && items.length > 0 && <button type="button" className="ac-ab" aria-expanded={filtros} onClick={() => setFiltros((f) => !f)}>{filtros ? "Fechar filtros" : ativos ? `Filtros (${ativos})` : "Filtros"}</button>}
            {(amplo || filtros) && items.length > 0 && <div className="ac-gs">{grupo("Tipo", tipos, tipo, setTipo, (v) => PLURAL[v] || v)}{grupo("Tema", temas, tema, setTema)}{grupo("Ano", anos, ano, setAno)}</div>}
            <div className="ac-co">
                <div className="ac-es">
                    <div className="ac-ba"><p aria-live="polite">{achados.length || !items.length ? conta(achados.length) : "Sem resultados"}{achados.length > 0 && q.trim() && <> para “{q.trim()}”</>}</p>{ativos > 0 && achados.length > 0 && <button type="button" onClick={limpar}>{q ? "Limpar busca e filtros" : "Limpar filtros"}</button>}
                        {achados.length > 1 && <label><span className="ac-vh">Ordenar por</span><select value={ordem} onChange={(e) => setOrdem(e.target.value)}><option value="novas">Mais recentes</option><option value="antigas">Mais antigas</option><option value="titulo">Título, de A a Z</option></select></label>}</div>
                    <ol className="ac-ls">
                        {vistos.map((i, k) => { const it = items[i], novo = ordem !== "titulo" && (!k || items[vistos[k - 1]].year !== it.year); return (
                            <li key={i} className={(novo ? "novo " : "") + (ordem === "titulo" ? "solto" : "")}>
                                {novo && <span className="ac-an">{it.year}</span>}
                                <button type="button" className="ac-li" {...(amplo ? { "aria-pressed": sel === i } : { "aria-expanded": sel === i })} onClick={() => setEscolha(!amplo && sel === i ? null : i)}>
                                    <span className="ac-mi" style={it.cover?.src || (it.kind === "Revista LADA" && capa?.src) ? { backgroundImage: `url("${it.cover?.src || capa?.src}")`, backgroundSize: "cover", backgroundPosition: "center" } : pano(it.kind)} aria-hidden />
                                    <span className="ac-tx"><span className="ac-ti"><span><Marca t={[it.kind, it.theme].filter(Boolean).join(", ")} termos={termos} /></span>{it.current && <b>Edição atual</b>}</span><span className="ac-no"><Marca t={it.title} termos={termos} /></span><span className="ac-qu"><Marca t={ordem === "titulo" ? [it.authors, it.year].filter(Boolean).join(", ") : it.authors} termos={termos} /></span></span>
                                    <svg className="ac-se2" viewBox="0 0 24 24" aria-hidden><path d={amplo ? "m9 5 7 7-7 7" : "m5 9 7 7 7-7"} /></svg>
                                </button>
                                {!amplo && sel === i && <div className="ac-de"><div className="ac-pa"><Exemplar it={it} capa={capa} classe="entra" /></div>{ficha(i)}</div>}
                            </li>
                        ) })}
                    </ol>
                    {achados.length > ate && <button type="button" className="ac-ma" onClick={() => setAte((n) => n + porVez)}>Mostrar mais {Math.min(porVez, achados.length - ate)}</button>}
                    {!achados.length && <div className="ac-va"><h3>{items.length ? (q.trim() ? `Nada encontrado para “${q.trim()}”.` : "Nenhuma publicação com esses filtros.") : "As publicações da Liga vão aparecer aqui."}</h3><p>{items.length ? "Tente um termo mais curto, o sobrenome de quem escreveu ou um dos temas acima." : "Artigos, edições da revista, obras coletivas e anais, com PDF e citação."}</p>{items.length > 0 && <button type="button" className="ac-bt" onClick={limpar}>Limpar busca e filtros</button>}</div>}
                    {chamada && <p className="ac-pe">{chamada} {chamadaBotao && <a href={chamadaLink || "#"} onClick={vai}>{chamadaBotao}</a>}</p>}
                </div>
                {amplo && <aside aria-label="Publicação escolhida">{sel !== null && <div className="ac-gd"><div className="ac-pa">{saindo !== null && saindo !== sel && items[saindo] && <Exemplar key={"s" + saindo} it={items[saindo]} capa={capa} classe="sai" />}<Exemplar key={sel} it={items[sel]} capa={capa} classe={saindo !== null ? "entra" : ""} /></div>{ficha(sel)}</div>}</aside>}
            </div>
        </div>
    )
}
Acervo.displayName = "Acervo"

const CSS = `
.lada-ac *{font-variant-numeric:lining-nums!important}.lada-ac,.lada-ac *{box-sizing:border-box}.lada-ac h2,.lada-ac h3,.lada-ac p,.lada-ac ol{margin:0;padding:0}.lada-ac button,.lada-ac select,.lada-ac input{font-family:inherit;color:inherit;border-radius:0}.lada-ac button{cursor:pointer;background:none;border:0;padding:0;text-align:inherit}
.lada-ac :focus-visible{outline:2px solid #7E6030;outline-offset:4px}.ac-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.lada-ac mark{color:inherit;background:linear-gradient(rgba(196,160,84,.5),rgba(196,160,84,.5)) 0 88%/100% .42em no-repeat}
.ac-to{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:18px 60px;margin-bottom:clamp(26px,calc(var(--w)*.03),44px)}.ac-to h2{font:500 clamp(46px,calc(var(--w)*.068),98px)/.96 ${SERIF};letter-spacing:-.025em;text-wrap:balance;max-width:100%}.ac-to p{font:400 18px/1.5 ${SANS};max-width:340px;padding-bottom:.5em;text-wrap:pretty}
.ac-bu{display:flex;align-items:center;gap:18px;height:84px;padding:0 30px;background:rgba(253,251,245,.86);border:1.5px solid #173323;border-radius:0 28px 0 28px;cursor:text;transition:border-radius .5s cubic-bezier(.2,.8,.2,1),box-shadow .4s,background .3s}.ac-bu:hover{background:#FDFBF5}.ac-bu:focus-within{background:#FDFBF5;border-radius:28px 0 28px 0;box-shadow:0 22px 50px -22px rgba(23,51,35,.5)}
.ac-bu svg{flex:none;width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}.lada-ac .ac-bu input{flex:1;min-width:0;height:100%;border:0;outline:none;background:transparent;font:500 clamp(24px,calc(var(--w)*.026),34px)/1.2 ${SERIF};letter-spacing:-.01em}.ac-bu input::placeholder{color:rgba(23,51,35,.6);opacity:1}.ac-bu input::-webkit-search-cancel-button{display:none}
.lada-ac .ac-bu button{font:500 17px ${SANS};padding:12px 0;border-bottom:1px solid currentColor}.ac-bu kbd{font:500 18px/1 ${SANS};border:1px solid rgba(23,51,35,.4);border-radius:0 8px 0 8px;width:34px;height:34px;display:grid;place-items:center;color:rgba(23,51,35,.75)}
.ac-gs{display:flex;flex-wrap:wrap;gap:20px 54px;margin-top:28px}.ac-gr>span{display:block;font:500 16px ${SANS};color:rgba(23,51,35,.78);margin-bottom:6px}.ac-gr>div{display:flex;flex-wrap:wrap;gap:4px 4px;margin-left:-14px}
.lada-ac .ac-op{font:500 18px/1.2 ${SANS};padding:11px 14px;border-radius:0 13px 0 13px;transition:background .25s,color .25s,border-radius .45s cubic-bezier(.2,.8,.2,1)}.ac-op small{font:400 15px ${SANS};margin-left:7px;opacity:.72}.ac-op:hover:not(:disabled){background:rgba(23,51,35,.1)}.lada-ac .ac-op[aria-pressed=true]{background:#173323;color:#F4EFE3;border-radius:13px 0 13px 0}.ac-op:disabled{opacity:.42;cursor:default}
.ac-co{display:grid;grid-template-columns:minmax(0,1fr);margin-top:34px}.amplo .ac-co{grid-template-columns:minmax(0,1fr) clamp(320px,29%,420px);gap:clamp(44px,calc(var(--w)*.06),88px);align-items:start}
.ac-es{background:rgba(252,250,243,.74);border:1px solid rgba(23,51,35,.22);border-radius:0 40px 0 40px;padding:20px clamp(20px,calc(var(--w)*.026),38px) 26px}
.ac-ba{display:flex;flex-wrap:wrap;align-items:center;gap:6px 24px;min-height:50px;padding-bottom:12px;font:400 17px/1.4 ${SANS}}.ac-ba p{margin-right:auto;overflow-wrap:anywhere}.lada-ac .ac-ba button{font:500 17px ${SANS};padding:8px 0;border-bottom:1px solid currentColor}.lada-ac .ac-ba select{appearance:none;-webkit-appearance:none;font:500 17px ${SANS};padding:9px 26px 9px 2px;border:0;border-bottom:1px solid rgba(23,51,35,.5);cursor:pointer;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%23173323' stroke-width='1.6'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E") right 4px center/12px no-repeat}.lada-ac select option{color:#173323;background:#FDFBF5}
.ac-ls{list-style:none}.ac-ls li{position:relative;border-top:1px solid rgba(23,51,35,.16)}.amplo .ac-ls li{padding-left:104px}.amplo .ac-ls li:not(.novo):not(.solto){border-top-color:transparent}.amplo .ac-ls li:not(.novo):not(.solto):before{content:"";position:absolute;left:104px;right:0;top:-1px;border-top:1px solid rgba(23,51,35,.16)}.amplo .ac-ls li.solto{padding-left:0}
.ac-an{font:500 40px/1 ${SERIF};letter-spacing:-.02em;color:#6E5126}.amplo .ac-an{position:absolute;left:0;top:29px}.estreito .ac-an{display:block;padding:22px 0 2px}
.lada-ac .ac-li{display:grid;grid-template-columns:58px minmax(0,1fr) 22px;align-items:center;gap:22px;width:100%;padding:18px 0}.ac-mi{display:block;width:58px;height:82px;border-radius:1px 3px 3px 1px;box-shadow:inset 3px 0 3px rgba(0,0,0,.18),0 1px 3px rgba(23,51,35,.4);transition:transform .5s cubic-bezier(.2,.9,.25,1.2),box-shadow .5s;transform-origin:50% 100%}
.ac-li:hover .ac-mi{transform:translateY(-5px)}.ac-li[aria-pressed=true] .ac-mi,.ac-li[aria-expanded=true] .ac-mi{transform:translateY(-6px) rotate(-5deg);box-shadow:inset 3px 0 3px rgba(0,0,0,.18),0 14px 18px -6px rgba(23,51,35,.5)}
.ac-tx{display:grid;gap:3px;min-width:0}.ac-ti{font:500 16px/1.35 ${SANS};color:#5E1F22;display:flex;flex-wrap:wrap;gap:2px 14px}.ac-ti b{font-weight:500;color:#6E5126}.ac-no{font:600 clamp(23px,calc(var(--w)*.021),28px)/1.14 ${SERIF};letter-spacing:-.005em;overflow-wrap:anywhere;text-wrap:pretty;text-decoration:underline;text-decoration-color:transparent;text-decoration-thickness:1px;text-underline-offset:.16em;transition:text-decoration-color .25s}.ac-li:hover .ac-no,.ac-li[aria-pressed=true] .ac-no{text-decoration-color:currentColor}.ac-qu{font:400 17px/1.4 ${SANS};color:rgba(23,51,35,.84)}
.ac-se2{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;opacity:.6;transition:transform .4s,opacity .3s}.amplo .ac-li:hover .ac-se2,.amplo .ac-li[aria-pressed=true] .ac-se2{transform:translateX(4px);opacity:1}.estreito .ac-li[aria-expanded=true] .ac-se2{transform:rotate(180deg)}
.lada-ac .ac-ma{font:500 18px ${SANS};display:block;margin:14px 0 4px;padding:10px 0;border-bottom:1px solid currentColor}.ac-va{border-top:1px solid rgba(23,51,35,.16);padding:44px 0 34px;display:grid;gap:12px;justify-items:start;min-height:300px;align-content:start}.ac-va h3{font:600 32px/1.15 ${SERIF};overflow-wrap:anywhere}.ac-va p{font:400 18px/1.5 ${SANS};max-width:440px;margin-bottom:12px}
.ac-pe{border-top:1px solid rgba(23,51,35,.16);padding-top:20px!important;margin-top:4px!important;font:400 17px/1.5 ${SANS}}.ac-pe a{color:inherit;font-weight:500;text-underline-offset:.22em}
.ac-gd{position:relative}.amplo aside{position:sticky;top:92px}
.ac-pa{position:relative;display:grid;place-items:center;--e:clamp(10.5px,1.42vh,14px);font-size:var(--e);padding:10px 0 34px}.estreito .ac-pa{--e:11.5px;padding:6px 0 26px}.ac-ex{grid-area:1/1;width:20em;height:28.4em;position:relative;perspective:100em}
.ac-gi{position:absolute;inset:0;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,-16deg));transform-style:preserve-3d;transition:transform .35s cubic-bezier(.2,.7,.2,1)}.ac-gi>*{position:absolute;inset:0}.ac-so{inset:4% -2% -4% 4%!important;background:rgba(30,38,20,.5);filter:blur(20px);transform:translateZ(-18px)}.ac-fo{border-radius:1px 3px 3px 1px;box-shadow:0 0 1px rgba(60,50,30,.5)}
.ac-ro{background:linear-gradient(90deg,#d9d2c0,#fbf8f0 14%);border-radius:1px 3px 3px 1px;display:flex;flex-direction:column;padding:13% 10% 9% 17%;font-family:${SERIF}}.ac-ro em{font:500 1.05em/1.25 ${SERIF}}.ac-ro strong{font:600 1.6em/1.12 ${SERIF};margin:auto 0;overflow-wrap:anywhere}.ac-ro span{font:500 .92em/1.35 ${SERIF}}
.ac-cp{transform-origin:0 50%;transform-style:preserve-3d;transition:transform .75s cubic-bezier(.3,.7,.2,1)}@media(hover:hover){.ac-ex:hover .ac-cp{transform:rotateY(-104deg)}}.ac-fr,.ac-ve{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}.ac-fr{border-radius:2px 4px 4px 2px;box-shadow:0 0 1px rgba(0,0,0,.6)}.ac-ve{transform:rotateY(180deg);background:linear-gradient(270deg,#d5cebc,#f6f2e6 12%)}.ac-lo{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.3),rgba(255,255,255,.16) 2.4%,rgba(0,0,0,.14) 4.4%,transparent 8%),linear-gradient(115deg,rgba(255,255,255,.16),transparent 40%)}
.ac-pn{position:absolute;inset:0;display:flex;flex-direction:column;padding:15% 14% 13% 16%;font-family:${SERIF}}.ac-pn span{font:600 1.25em/1 ${SERIF};letter-spacing:.02em}.ac-pn strong{font-weight:600;line-height:1.1;letter-spacing:-.01em;margin-top:1.1em;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow:hidden}.ac-pn em{font:500 1.12em/1.3 ${SERIF};margin-top:.9em;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.ac-pn i{font:500 1.05em/1.2 ${SERIF};margin-top:auto;display:flex;justify-content:space-between;gap:1em}.ac-pn u{text-decoration:none}
.ac-ft{position:absolute;inset:0;background:#2C4934;color:#F4EFE3}.ac-ft img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ac-ft:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,29,20,.55),transparent 34%,transparent 52%,rgba(12,29,20,.82))}.ac-ft b{position:absolute;z-index:1;left:7.5%;top:5.5%;font:600 3.1em/.9 ${SERIF};letter-spacing:-.02em;white-space:nowrap}.ac-ft div{position:absolute;z-index:1;left:7.5%;right:7.5%;bottom:6%;display:flex;flex-wrap:wrap;justify-content:space-between;gap:.5em}.ac-ft strong{flex:0 0 100%;font:600 1.8em/1.08 ${SERIF}}.ac-ft span{font:400 .95em/1.2 ${SANS}}
.ac-ex.entra{animation:ac-e .62s cubic-bezier(.2,.75,.25,1) both}.ac-ex.sai{animation:ac-s .42s cubic-bezier(.5,0,.8,.4) both;pointer-events:none}@keyframes ac-e{from{opacity:0;transform:translateX(34%) rotateY(-62deg) scale(.9)}40%{opacity:1}}@keyframes ac-s{to{opacity:0;transform:translateX(-30%) rotateY(48deg) scale(.9)}}
.ac-fi{animation:ac-f .5s .08s both}@keyframes ac-f{from{opacity:0;transform:translateY(10px)}}.ac-at{font:500 17px ${SANS};color:#5E1F22;margin-bottom:6px!important}.ac-fi h3{font:600 clamp(27px,calc(var(--w)*.0235),33px)/1.1 ${SERIF};letter-spacing:-.01em;overflow-wrap:anywhere;text-wrap:balance}.ac-au{font:400 18px/1.45 ${SANS};margin-top:8px!important}.ac-me{font:400 17px/1.45 ${SANS};color:rgba(23,51,35,.82)}.ac-re{font:400 18px/1.55 ${SANS};margin-top:14px!important;text-wrap:pretty}
.ac-ac{margin:18px 0 20px;display:flex;align-items:center;gap:22px}.lada-ac .ac-bt{display:inline-block;background:#173323;border:1px solid #173323;color:#F4EFE3;font:500 17px/1.2 ${SANS};padding:17px 30px;border-radius:0 22px 0 22px;text-decoration:none;transition:border-radius .5s cubic-bezier(.2,.8,.2,1),background .3s}.lada-ac .ac-bt:hover{background:#2C4934;border-radius:22px 0 22px 0}.ac-se{font:500 17px/1.2 ${SANS};color:rgba(23,51,35,.82);border:1px dashed rgba(23,51,35,.5);padding:16px 26px;border-radius:0 22px 0 22px}
.ac-ci{border-top:1px solid rgba(23,51,35,.28);padding-top:14px}.ac-ci>span{font:500 16px ${SANS};color:rgba(23,51,35,.82)}.ac-ci p{font:500 19px/1.32 ${SERIF};margin:4px 0 8px!important;overflow-wrap:anywhere}.ac-ci strong{font-weight:700}.lada-ac .ac-ci button{font:500 17px ${SANS};padding:8px 0;border-bottom:1px solid currentColor}
.lada-ac .ac-ab{font:500 18px ${SANS};margin-top:16px;padding:12px 0;border-bottom:1px solid currentColor}.estreito .ac-bu{height:70px;padding:0 18px;gap:12px}.estreito .ac-bu svg{width:24px;height:24px}.estreito .ac-gs{margin-top:16px;flex-direction:column}.estreito .ac-co{margin-top:22px}.estreito .ac-es{border-radius:0 28px 0 28px;margin:0 -6px}.estreito .ac-li{gap:16px;grid-template-columns:50px minmax(0,1fr) 20px}.estreito .ac-mi{width:50px;height:71px}.ac-de{padding:8px 0 28px}.medio .ac-de{display:grid;grid-template-columns:auto minmax(0,1fr);gap:44px;align-items:start;padding:14px 10px 34px 66px}
@media(prefers-reduced-motion:reduce){@keyframes ac-e{from{opacity:0;transform:translateX(9%)}}@keyframes ac-s{to{opacity:0;transform:translateX(-9%)}}}`

const pub = (title: string, authors: string, kind: string, theme: string, year: string, mais: Partial<Item> = {}) => ({ title, authors, kind, theme, year, abstract: "[Resumo da publicação em até cinco linhas.]", where: "", words: "", current: false, citation: "", ...mais })
addPropertyControls(Acervo, {
    titulo: { type: ControlType.String, title: "Título", defaultValue: "Pesquise o que a Liga publica." },
    apoio: { type: ControlType.String, title: "Apoio", displayTextArea: true, defaultValue: "Artigos, edições da Revista LADA, obras coletivas e anais de evento." },
    capa: { type: ControlType.ResponsiveImage, title: "Capa da revista" },
    items: {
        type: ControlType.Array, title: "Publicações",
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Título", defaultValue: "[Título do artigo científico]" },
                authors: { type: ControlType.String, title: "Autoria", defaultValue: "[Autor(a)]", description: "Nome e sobrenome. Separe por ponto e vírgula." },
                kind: { type: ControlType.Enum, title: "Tipo", options: TIPOS, defaultValue: "Artigo" },
                theme: { type: ControlType.String, title: "Tema", defaultValue: "Clima" },
                year: { type: ControlType.String, title: "Ano", defaultValue: "2027" },
                abstract: { type: ControlType.String, title: "Resumo", displayTextArea: true, defaultValue: "[Resumo da publicação em até cinco linhas.]" },
                words: { type: ControlType.String, title: "Palavras-chave", defaultValue: "", description: "Não aparecem, mas a busca encontra." },
                where: { type: ControlType.String, title: "Volume e páginas", defaultValue: "", description: "Ex.: v. 1, n. 1, p. 10-32. Em anais, o nome do evento." },
                file: { type: ControlType.File, title: "PDF", allowedFileTypes: ["pdf"] },
                link: { type: ControlType.Link, title: "ou link" },
                current: { type: ControlType.Boolean, title: "Edição atual", defaultValue: false },
                cover: { type: ControlType.ResponsiveImage, title: "Capa própria" },
                citation: { type: ControlType.String, title: "Citação pronta", displayTextArea: true, defaultValue: "", description: "Vazio: o site monta em ABNT." },
            },
        },
        defaultValue: [
            pub("Revista LADA, edição nº [00]", "Liga Acadêmica de Direito Ambiental da PUC-SP", "Revista LADA", "[Tema da edição]", "2027", { current: true, abstract: "Artigos selecionados por chamada pública, revisados pela Liga." }),
            pub("[Título do artigo científico]", "[Autor(a)] e [Autor(a)]", "Artigo", "Clima", "2027"), pub("[Título da obra coletiva]", "Organização: [Nome]", "Obra coletiva", "Biodiversidade", "2026"),
            pub("[Título do artigo científico]", "[Autor(a)]", "Artigo", "Biodiversidade", "2026"), pub("[Título do resumo apresentado]", "[Autor(a)]", "Anais de evento", "Clima", "2026"),
        ],
    },
    porVez: { type: ControlType.Number, title: "Por vez", defaultValue: 8, min: 3, max: 30, step: 1, displayStepper: true },
    chamada: { type: ControlType.String, title: "Chamada", defaultValue: "Quer publicar com a Liga?" },
    chamadaBotao: { type: ControlType.String, title: "Texto do link", defaultValue: "Ver chamadas abertas na agenda" },
    chamadaLink: { type: ControlType.String, title: "Destino", defaultValue: "#agenda" },
})
