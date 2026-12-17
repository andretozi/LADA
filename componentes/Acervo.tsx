// Pesquisa da produção da LADA. Cada publicação é uma folha de um mesmo galho: entrou uma publicação nova, nasce uma folha, sem capa para desenhar.
// As publicações vêm da coleção "Publicações" do CMS do Framer (componente PublicacaoCMS) ou, se ela estiver vazia, da lista deste painel.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const FOLHAS = "https://framerusercontent.com/images/mLf3dTfx7yqEw8EVJBMtLJRiQJM.webp" // 8 folhas, 4 por linha, na luz desta seção
const GALHO = "https://framerusercontent.com/images/3K895LJzgcGfBdv2PLQtKpWh8Q4.webp"
/** Onde as folhas nascem: [x, y (fração da largura), direção em graus, é ponta]. */
const PONTOS: number[][] = [[0.098,0.1578,57,1],[0.1398,0.0914,-89,0],[0.1523,0.0773,0,0],[0.1688,0.0637,-41,1],[0.1703,0.1441,-3,0],[0.1848,0.1551,68,0],[0.2082,0.1602,7,1],[0.2496,0.1242,9,0],[0.2629,0.1371,78,0],[0.2852,0.1434,8,1],[0.3152,0.0637,-70,0],[0.3156,0.0398,-87,1],[0.3156,0.0668,77,0],[0.3301,0.0594,91,0],[0.332,0.0566,-93,0],[0.3332,0.0609,110,1],[0.3449,0.0469,196,0],[0.3453,0.0469,193,0],[0.3473,0.0453,14,0],[0.3523,0.1395,13,0],[0.3613,0.1562,117,0],[0.3652,0.1789,90,1],[0.3691,0.0359,-24,1],[0.3844,0.1793,27,1],[0.3852,0.1863,86,0],[0.3945,0.0934,-51,1],[0.4051,0.1973,29,1],[0.4699,0.1574,112,0],[0.4844,0.1734,43,1],[0.4859,0.0719,-38,1],[0.5164,0.1199,2,0],[0.5367,0.1078,-27,1],[0.5402,0.1727,111,0],[0.552,0.1945,65,1],[0.5594,0.1969,78,0],[0.5801,0.2098,25,1],[0.6191,0.1109,-33,1],[0.6555,0.1816,76,0],[0.6766,0.1891,21,1],[0.6832,0.1316,-109,0],[0.6906,0.1133,-38,0],[0.6984,0.0918,-59,1],[0.7207,0.1773,69,1],[0.7297,0.1496,-58,1],[0.768,0.1781,-7,0],[0.7844,0.1883,61,0],[0.7875,0.1434,-106,0],[0.798,0.1289,-4,0],[0.8059,0.1977,31,1],[0.8086,0.1082,-59,1],[0.8207,0.1625,45,1],[0.8492,0.1285,-23,0],[0.8574,0.1449,-48,0],[0.8578,0.107,-63,1],[0.8746,0.141,24,0],[0.8938,0.1352,-70,0],[0.8945,0.1609,26,1],[0.9102,0.1258,16,0],[0.927,0.1195,-64,0],[0.9438,0.1105,4,0],[0.9633,0.0984,-25,1]]
const TIPOS = ["Artigo", "Revista LADA", "Obra coletiva", "Anais de evento"]
const PLURAL: Record<string, string> = { Artigo: "artigos", "Revista LADA": "edições da revista", "Obra coletiva": "obras coletivas", "Anais de evento": "anais de evento" }
const ESPECIE: Record<string, number> = { Artigo: 1, "Revista LADA": 4, "Obra coletiva": 0, "Anais de evento": 2 } // a forma da folha diz o tipo
interface Item { slug?: string; title: string; authors: string; kind: string; theme: string; year: string; abstract?: string; where?: string; words?: string; current?: boolean; file?: string; link?: string; citation?: string }
interface Props { titulo: string; apoio: string; fonte: "cms" | "painel"; items: Item[]; chamada: string; chamadaBotao: string; chamadaLink: string; porVez: number; style?: React.CSSProperties }

const limpa = (s: string) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
const rotulo = (s: string) => limpa(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
const semente = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296 }
const especie = (k: string) => ESPECIE[k] ?? [3, 5][Math.floor(semente(k || "") * 2)]
const palavras = (s?: string) => (s || "").split(/\s*[;,]\s*/).filter(Boolean)
const palheiro = (i: Item) => limpa([i.title, i.authors, i.theme, i.kind, PLURAL[i.kind], i.year, i.abstract, i.words, i.where].filter(Boolean).join(" "))
const brota = (s: string) => (s || "").startsWith("[")
const porNome = (a: string, b: string) => Number(brota(a)) - Number(brota(b)) || a.localeCompare(b, "pt")
/** Quantas letras separam duas palavras, para sugerir a grafia certa. */
function distancia(a: string, b: string) { let l = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, l[j] + 1, l[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); l = n } return l[b.length] }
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

/** Trecho do resumo (ou a palavra-chave) em que o termo aparece, quando ele não está à vista no título, na autoria nem no tema. */
function trecho(i: Item, termos: string[]) {
    const visto = limpa([i.title, i.authors, i.kind, i.theme, i.year].join(" ")), falta = termos.find((t) => !visto.includes(t)); if (!falta) return ""
    const r = i.abstract || "", k = limpa(r).indexOf(falta); if (k < 0) { const p = palavras(i.words).find((w) => limpa(w).includes(falta)); return p ? `Palavra-chave: ${p}` : "" }
    let a = Math.max(0, k - 70), b = Math.min(r.length, k + 110); if (a) a = r.indexOf(" ", a) + 1; if (b < r.length) b = Math.max(k + falta.length, r.lastIndexOf(" ", b)); return (a ? "… " : "") + r.slice(a, b) + (b < r.length ? " …" : "")
}
/** Copia com o negrito da ABNT preservado. Devolve false se o navegador não deixar. */
async function copia(txt: string, html: string) {
    try { if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) { await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([txt], { type: "text/plain" }), "text/html": new Blob([html], { type: "text/html" }) })]); return true } } catch {}
    try { await navigator.clipboard.writeText(txt); return true } catch {}
    try { const a = document.createElement("textarea"); a.value = txt; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok } catch { return false }
}

// ---------- o galho ----------
const SOBRA = 90 // as folhas pendentes passam um pouco da faixa do galho
interface Folha { id: string; titulo: string; linha: string; tipo: string; ano: string; viva: boolean }
interface No { p: number[]; id: string; e: number; g: number; tam: number; vira: number; s: number; vs: number; a: number; va: number; o: number; nasce: number; px: number; py: number; ang: number; fase: number }
/** O galho e as folhas, desenhados num canvas só. Quem usa leitor de tela tem a lista, que traz tudo o que está aqui. */
function Galho({ folhas, aceso, rajada, escolhe, filtraAno, anoAtual }: { folhas: Folha[]; aceso: string; rajada: number; escolhe: (id: string) => void; filtraAno: (a: string) => void; anoAtual: string }) {
    const caixa = React.useRef<HTMLDivElement>(null), tela = React.useRef<HTMLCanvasElement>(null), vivo = React.useRef({ folhas, aceso, escolhe, sobre: "", vento: 0 }), [L, setL] = React.useState(0), [sobre, setSobre] = React.useState<{ id: string; x: number; y: number } | null>(null), acorda = React.useRef<() => void>(() => {})
    const chave = folhas.map((f) => f.id + f.tipo + f.ano).join("|")
    // largura da janela inteira: o galho atravessa a página de ponta a ponta
    React.useLayoutEffect(() => { const c = caixa.current; if (!c) return; const pai = c.parentElement!, parado = RenderTarget.current() === RenderTarget.canvas, m = () => { if (parado) { setL(pai.offsetWidth); return } const l = document.documentElement.clientWidth; c.style.width = l + "px"; c.style.marginLeft = -pai.getBoundingClientRect().left + "px"; setL(l) }; m(); const o = new ResizeObserver(m); o.observe(pai); window.addEventListener("resize", m); return () => { o.disconnect(); window.removeEventListener("resize", m) } }, [])
    const G = React.useMemo(() => { const bw = Math.min(2200, Math.max(L, L < 700 ? 900 : 1240)), ox = L - bw * (bw > L ? 0.992 : 1), cima = bw * (L < 700 ? 0.052 : 0.03), alt = Math.round(bw * 0.222 + cima + bw * (L < 700 ? 0.11 : 0.062)); return { bw, ox, oy: cima, alt } }, [L])
    /** Distribui as folhas: as mais antigas perto do tronco, as novas na ponta. Primeiro nas pontas dos ramos, depois nos nós. */
    const nos = React.useMemo(() => {
        if (!L) return [] as No[]; const { bw, ox, oy } = G, cabem = PONTOS.filter((p) => { const x = ox + p[0] * bw; return p[0] > 0.11 && x > 34 && x < L - 18 }), pontas = cabem.filter((p) => p[3]), n = folhas.length
        const ordem = folhas.map((f, i) => ({ f, i })).sort((a, b) => (a.f.ano || "").localeCompare(b.f.ano || "") || b.i - a.i).map((o) => o.f), base = n <= pontas.length ? pontas : cabem, lugar: number[][] = []
        const ref = Math.min(bw, 1920), tam = ref * Math.max(0.052, Math.min(L < 700 ? 0.135 : 0.112, 0.112 * Math.pow(6 / Math.max(6, n), 0.3))), dentro = base.filter((p) => ox + p[0] * bw + Math.max(0.35, Math.cos((p[2] * Math.PI) / 180)) * tam < L - 8)
        if (n && base.length) { if (n <= dentro.length) for (let i = 0; i < n; i++) lugar.push(dentro[n === 1 ? dentro.length - 1 : Math.round((0.1 + (0.9 * i) / (n - 1)) * (dentro.length - 1))]); else for (let i = 0; i < n; i++) lugar.push(base[Math.floor((i / n) * base.length)]) }
        const faz = (p: number[], id: string, e: number, t: number, k: number, ex = 0): No => { const h = semente(id + k), a0 = p[2] + ex + (h - 0.5) * 26, r = (a0 * Math.PI) / 180; return { p, id, e, g: a0 + 20 * Math.cos(r), tam: t * (0.86 + h * 0.3), vira: h > 0.5 ? 1 : -1, s: 0, vs: 0, a: 0, va: 0, o: 0, nasce: ((ox + p[0] * bw) / L) * 1.5 + h * 0.25, px: ox + p[0] * bw, py: oy + p[1] * bw, ang: 0, fase: h * 6.28 } }
        const usados = new Map<number[], number>(), r: No[] = []; ordem.forEach((f, k) => { const p = lugar[k], j = usados.get(p) || 0; usados.set(p, j + 1); r.push(faz(p, f.id, especie(f.tipo), tam, k, j ? (j % 2 ? 1 : -1) * 48 * Math.ceil(j / 2) : 0)) })
        cabem.forEach((p, k) => { if (!usados.has(p) && semente("b" + k) < (n > 20 ? 0.5 : 0.8)) r.push(faz(p, "", 6 + (k % 2), ref * (p[3] ? 0.03 : 0.022), k)) }); return r
    }, [L, G, chave])
    const anos = React.useMemo(() => { const m = new Map<string, number[]>(); nos.forEach((n) => { const f = n.id && folhas.find((x) => x.id === n.id); if (f && f.ano) m.set(f.ano, [...(m.get(f.ano) || []), n.px]) }); let ult = -999; return [...m].map(([a, x]) => ({ a, x: x.reduce((s, v) => s + v, 0) / x.length })).sort((a, b) => b.x - a.x).filter((o) => { if (Math.abs(ult - o.x) < 92) return false; ult = o.x; return true }) }, [nos])
    vivo.current.folhas = folhas; vivo.current.aceso = aceso; vivo.current.escolhe = escolhe
    const nosRef = React.useRef<No[]>([]), img = React.useRef<{ g?: HTMLImageElement; f?: HTMLImageElement }>({})
    React.useEffect(() => { const antes = new Map(nosRef.current.map((n) => [n.id || "b" + n.p[0], n])); nos.forEach((n) => { const a = antes.get(n.id || "b" + n.p[0]); if (a) { n.s = a.s; n.o = a.o; n.a = a.a; n.nasce = 0 } }); nosRef.current = nos; acorda.current() }, [nos])
    React.useEffect(() => { acorda.current() }, [folhas, aceso])
    React.useEffect(() => { if (rajada) { vivo.current.vento = 1; acorda.current() } }, [rajada])
    React.useEffect(() => {
        const c = tela.current, x = c?.getContext("2d"); if (!c || !x || !L) return; const { bw, ox, oy, alt } = G, d = Math.min(2, window.devicePixelRatio || 1); c.width = L * d; c.height = (alt + SOBRA) * d
        const alvo = RenderTarget.current(), parado = alvo === RenderTarget.canvas || alvo === RenderTarget.export || window.matchMedia("(prefers-reduced-motion: reduce)").matches, rato = { x: -999, y: -999, vx: 0 }; let raf = 0, t = 0, ant = 0, viu = parado, ve = parado, ok = true
        const pinta = (dt: number) => {
            const v = vivo.current, { g, f } = img.current; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, L, alt + SOBRA); if (!g?.complete || !g.naturalWidth || !f?.complete || !f.naturalWidth) return
            const quem = new Map(v.folhas.map((q) => [q.id, q.viva])), foco = v.sobre || v.aceso, filtrou = v.folhas.some((q) => !q.viva); v.vento *= Math.exp(-dt * 1.1)
            const balanco = parado ? 0 : Math.sin(t * 0.55) * 0.0016 + v.vento * Math.sin(t * 5) * 0.004; x.save(); x.translate(ox, oy + bw * 0.12); x.rotate(balanco); x.translate(-ox, -(oy + bw * 0.12))
            const uma = (n: No) => {
                const viva = !n.id || quem.get(n.id), eu = !!n.id && n.id === foco, ts = t > n.nasce || parado ? (n.id ? (eu ? 1.3 : viva ? (filtrou ? 1.13 : 1) : 0.74) : filtrou ? 0.7 : 1) : 0, to = n.id ? (viva ? (foco && !eu ? 0.82 : 1) : 0.13) : filtrou ? 0.28 : 0.72
                if (parado) { n.s = ts; n.o = to } else { const h = Math.min(dt, 0.033); n.vs += (90 * (ts - n.s) - 11.5 * n.vs) * h; n.s += n.vs * h; n.o += (to - n.o) * (1 - Math.exp(-dt * 5)); const brisa = (Math.sin(t * 1.15 + n.px * 0.006 + n.fase * 0.3) * 0.05 + Math.sin(t * 2.6 + n.fase) * 0.025) * (1 + v.vento * 7), mx = n.px + Math.cos(n.ang) * n.tam * 0.5, my = n.py + Math.sin(n.ang) * n.tam * 0.5, p = Math.exp(-((rato.x - mx) ** 2 + (rato.y - my) ** 2) / 9000); n.va += (46 * (brisa - n.a) - 5.2 * n.va + p * rato.vx * 0.05) * h; n.a += n.va * h }
                n.ang = (n.g * Math.PI) / 180 + n.a; if (n.s < 0.01) return; const w = n.tam * n.s, e = n.e; x.save(); x.translate(n.px, n.py); x.rotate(n.ang + Math.PI / 2); x.scale(n.vira * (0.9 + 0.1 * Math.cos(t * 0.9 + n.fase + n.a * 6)), 1); x.globalAlpha = Math.max(0, Math.min(1, n.o)); x.drawImage(f, (e % 4) * 256, Math.floor(e / 4) * 256, 256, 256, -w / 2, -w * 0.955, w, w); x.restore()
            }
            const N = nosRef.current, ult = N.length - 1; for (let i = ult; i >= 0; i--) if (i % 3 === 0 && N[i].id !== foco) uma(N[i]); x.globalAlpha = 1; x.drawImage(g, ox, oy, bw, bw / 4); for (let i = ult; i >= 0; i--) if (i % 3 && N[i].id !== foco) uma(N[i]); N.forEach((n) => { if (n.id && n.id === foco) uma(n) }); x.globalAlpha = 1; x.restore()
        }
        const laco = (a: number) => { raf = 0; const dt = Math.min(0.05, (a - ant) / 1000 || 0.016); ant = a; if (viu) t += dt; rato.vx *= Math.exp(-dt * 8); pinta(dt); if (ve && ok) raf = requestAnimationFrame(laco) }
        const pede = () => { if (parado) pinta(0.016); else if (!raf && ve) { ant = performance.now(); raf = requestAnimationFrame(laco) } }; acorda.current = pede
        const carrega = (k: "g" | "f", u: string) => { if (img.current[k]?.complete) return; const i = img.current[k] || new Image(); i.onload = pede; if (!i.src) i.src = u; img.current[k] = i }; carrega("g", GALHO); carrega("f", FOLHAS); pede()
        const io = new IntersectionObserver(([e]) => { ve = parado || e.isIntersecting; if (e.intersectionRatio > 0.3) viu = true; if (ve) pede() }, { threshold: [0, 0.31] }); io.observe(c)
        const acha = (e: PointerEvent | MouseEvent) => { const r = c.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top; let m: No | null = null, q = 1; for (const n of nosRef.current) { if (!n.id) continue; const k = Math.hypot(X - n.px - Math.cos(n.ang) * n.tam * 0.52, Y - n.py - Math.sin(n.ang) * n.tam * 0.52) / (n.tam * 0.46); if (k < q) { q = k; m = n } } return { X, Y, m } }
        const mexe = (e: PointerEvent) => { const { X, Y, m } = acha(e); if (rato.x > -900) rato.vx = Math.max(-60, Math.min(60, rato.vx + (X - rato.x))); rato.x = X; rato.y = Y; if (e.pointerType === "touch") return; const id = m?.id || ""; c.style.cursor = id ? "pointer" : ""; if (id !== vivo.current.sobre) { vivo.current.sobre = id; setSobre(m ? { id, x: m.px + Math.cos(m.ang) * m.tam * 0.5, y: m.py + Math.sin(m.ang) * m.tam * 0.5 } : null); pede() } }
        const sai = () => { rato.x = -999; vivo.current.sobre = ""; setSobre(null); pede() }, clica = (e: MouseEvent) => { const { m } = acha(e); if (m) vivo.current.escolhe(m.id) }
        c.addEventListener("pointermove", mexe); c.addEventListener("pointerleave", sai); c.addEventListener("click", clica)
        return () => { ok = false; cancelAnimationFrame(raf); io.disconnect(); c.removeEventListener("pointermove", mexe); c.removeEventListener("pointerleave", sai); c.removeEventListener("click", clica); acorda.current = () => {} }
    }, [L, G])
    const s = sobre && folhas.find((f) => f.id === sobre.id)
    return (
        <div ref={caixa} className="ac-ga" style={{ height: G.alt || 420 }}>
            <canvas ref={tela} aria-hidden style={{ width: "100%", height: G.alt + SOBRA, display: "block" }} />
            {s && sobre && <p className="ac-eti" aria-hidden style={{ left: Math.max(16, Math.min(L - 336, sobre.x - 160)), top: sobre.y < G.alt * 0.42 ? sobre.y + G.bw * 0.05 : undefined, bottom: sobre.y < G.alt * 0.42 ? undefined : G.alt - sobre.y + G.bw * 0.05 }}><strong>{s.titulo}</strong><span>{s.linha}</span></p>}
            {anos.length > 0 && <div className="ac-anos" role="group" aria-label="Filtrar pelo ano em que a folha nasceu">{anos.map((o) => <button key={o.a} type="button" aria-pressed={anoAtual === o.a} style={{ left: Math.max(48, Math.min(L - 48, o.x)) }} onClick={() => filtraAno(anoAtual === o.a ? "" : o.a)}>{o.a}</button>)}</div>}
        </div>
    )
}
/** A folha de uma publicação na lista: a mesma espécie que está no galho. */
const Folhinha = ({ tipo, id }: { tipo: string; id: string }) => { const e = especie(tipo), h = semente(id); return <span className="ac-fo" aria-hidden style={{ backgroundImage: `url("${FOLHAS}")`, backgroundPosition: `${((e % 4) / 3) * 100}% ${Math.floor(e / 4) * 100}%`, ["--g" as any]: `${Math.round(24 + h * 34)}deg`, ["--f" as any]: h > 0.5 ? 1 : -1 }} /> }

// ---------- a frase que filtra ----------
interface Opcao { v: string; t: string; n?: number; tipo?: string }
/** Um trecho da frase que abre a lista de opções. Setas, Enter, Esc e a primeira letra funcionam como num seletor comum. */
function Trecho({ nome, ops, v, muda }: { nome: string; ops: Opcao[]; v: string; muda: (v: string) => void }) {
    const [abre, setAbre] = React.useState(false), [k, setK] = React.useState(0), [dx, setDx] = React.useState(0), raiz = React.useRef<HTMLSpanElement>(null), bot = React.useRef<HTMLButtonElement>(null), lis = React.useRef<HTMLUListElement>(null), id = React.useId(), atual = Math.max(0, ops.findIndex((o) => o.v === v))
    const pode = (i: number) => !!ops[i] && (ops[i].n !== 0 || ops[i].v === v), vai = (i: number, d: number) => { for (let j = i; j >= 0 && j < ops.length; j += d) if (pode(j)) return setK(j) }
    React.useLayoutEffect(() => { if (!abre) return; setK(atual); const l = lis.current!, r = l.getBoundingClientRect(), m = raiz.current!.closest(".lada-ac")!.getBoundingClientRect(); setDx(Math.min(0, m.right - (r.left - dx) - r.width)); l.focus({ preventScroll: true }); const f = (e: PointerEvent) => { if (!raiz.current?.contains(e.target as Node)) setAbre(false) }; document.addEventListener("pointerdown", f); return () => document.removeEventListener("pointerdown", f) }, [abre])
    React.useEffect(() => { if (abre) lis.current?.children[k]?.scrollIntoView({ block: "nearest" }) }, [k, abre])
    const fecha = (i?: number) => { if (i !== undefined && pode(i)) muda(ops[i].v); setAbre(false); bot.current?.focus({ preventScroll: true }) }
    const tecla = (e: React.KeyboardEvent) => { e.stopPropagation(); if (e.key === "Tab") return setAbre(false); if (e.key.length === 1 && e.key !== " ") { const i = [...ops.keys()].find((j) => pode((k + 1 + j) % ops.length) && limpa(ops[(k + 1 + j) % ops.length].t).startsWith(limpa(e.key))); if (i !== undefined) setK((k + 1 + i) % ops.length); return } const a: Record<string, () => void> = { ArrowDown: () => vai(k + 1, 1), ArrowUp: () => vai(k - 1, -1), Home: () => vai(0, 1), End: () => vai(ops.length - 1, -1), Enter: () => fecha(k), " ": () => fecha(k), Escape: () => fecha() }; if (a[e.key]) { e.preventDefault(); a[e.key]() } }
    return (
        <span ref={raiz} className="ac-tr">
            <button ref={bot} type="button" aria-haspopup="listbox" aria-expanded={abre} aria-label={`${nome}: ${ops[atual]?.t}`} className={v && v !== "novas" ? "cheio" : ""} onClick={() => setAbre((a) => !a)} onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); setAbre(true) } }}>{ops[atual]?.t}</button>
            {abre && <ul ref={lis} role="listbox" tabIndex={-1} aria-label={nome} aria-activedescendant={`${id}${k}`} onKeyDown={tecla} style={{ transform: `translateX(${dx}px)` }}>{ops.map((o, i) => <li key={o.v} id={`${id}${i}`} role="option" aria-selected={o.v === v} aria-disabled={!pode(i)} className={i === k ? "aqui" : ""} onPointerMove={() => pode(i) && setK(i)} onClick={() => pode(i) && fecha(i)}>{o.tipo && <Folhinha tipo={o.tipo} id="x" />}<span>{o.t}</span>{o.n !== undefined && <small>{o.n}</small>}</li>)}</ul>}
        </span>
    )
}

/**
 * Acervo
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Acervo({ titulo = "Pesquise o que a Liga publica.", apoio = "", fonte = "cms", items = [], chamada = "", chamadaBotao = "", chamadaLink = "", porVez = 10, style }: Props) {
    const raiz = React.useRef<HTMLDivElement>(null), campo = React.useRef<HTMLInputElement>(null), [W, setW] = React.useState(1300), amplo = W >= 900
    const [cms, setCms] = React.useState<Item[] | null>(null), [espera, setEspera] = React.useState(fonte === "cms")
    const [q, setQ] = React.useState(""), [tipo, setTipo] = React.useState(""), [tema, setTema] = React.useState(""), [ano, setAno] = React.useState(""), [ordem, setOrdem] = React.useState("novas"), [ate, setAte] = React.useState(porVez)
    const [aberta, setAberta] = React.useState<string | null>(null), [mexeu, setMexeu] = React.useState(false), [sobre, setSobre] = React.useState(""), [aviso, setAviso] = React.useState(""), [lista, setLista] = React.useState<string[]>([]), [rajada, setRajada] = React.useState(0)
    React.useLayoutEffect(() => { const e = raiz.current; if (!e) return; const m = () => setW(e.offsetWidth || 1300); m(); const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect() }, [])
    // recebe as publicações da coleção do CMS; se não vier nada, usa as do painel
    React.useEffect(() => { if (fonte !== "cms") { setCms(null); setEspera(false); return } const w = window as any, r = (w.__ladaAcervo = w.__ladaAcervo || { itens: new Map(), avisa: new Set() }); let t = 0; const f = () => { if (r.itens.size) { const ja = new Set<string>(); setCms(([...r.itens.values()] as Item[]).filter((i) => !i.slug || (!ja.has(i.slug) && !!ja.add(i.slug)))); setEspera(false) } else setCms(null) }; f(); r.avisa.add(f); t = window.setTimeout(() => setEspera(false), RenderTarget.current() === RenderTarget.canvas ? 0 : 1600); return () => { clearTimeout(t); r.avisa.delete(f) } }, [fonte])
    const pubs = React.useMemo(() => { const u = new Map<string, number>(); return (cms || (espera ? [] : items)).map((i) => { const b = rotulo(i.slug || "") || rotulo(i.title) || "publicacao", n = u.get(b) || 0; u.set(b, n + 1); return { ...i, id: n ? `${b}-${n + 1}` : b } }) }, [cms, items, espera])
    const busca = React.useMemo(() => pubs.map(palheiro), [pubs]), termos = React.useMemo(() => limpa(q).split(/\s+/).filter(Boolean), [q]), acha = (id: string) => pubs.find((p) => p.id === id)
    const passa = (i: number, fora = "") => { const it = pubs[i]; return (fora === "tipo" || !tipo || it.kind === tipo) && (fora === "tema" || !tema || it.theme === tema) && (fora === "ano" || !ano || it.year === ano) && termos.every((t) => busca[i].includes(t)) }
    const opcoes = (k: "kind" | "theme" | "year", fora: string, ord: (a: string, b: string) => number) => [...new Set(pubs.map((i) => i[k]).filter(Boolean))].sort(ord).map((v) => ({ v, n: pubs.filter((it, i) => it[k] === v && passa(i, fora)).length })), total = (f: string) => pubs.filter((_, i) => passa(i, f)).length
    const ops = { tipo: [{ v: "", t: "tudo", n: total("tipo") }, ...opcoes("kind", "tipo", (a, b) => (TIPOS.indexOf(a) + 9) % 9 - ((TIPOS.indexOf(b) + 9) % 9)).map((o) => ({ ...o, t: PLURAL[o.v] || o.v.toLowerCase(), tipo: o.v }))], tema: [{ v: "", t: "qualquer tema", n: total("tema") }, ...opcoes("theme", "tema", porNome).map((o) => ({ ...o, t: o.v }))], ano: [{ v: "", t: "qualquer ano", n: total("ano") }, ...opcoes("year", "ano", (a, b) => b.localeCompare(a)).map((o) => ({ ...o, t: o.v }))], ordem: [{ v: "novas", t: "das mais novas às mais antigas" }, { v: "antigas", t: "das mais antigas às mais novas" }, { v: "titulo", t: "de A a Z" }] }
    const achados = pubs.filter((_, i) => passa(i)).sort((a, b) => { const z = (s: string) => s.replace(/^\W+/, ""); if (ordem === "titulo") return z(a.title).localeCompare(z(b.title), "pt"); return (ordem === "novas" ? (b.year || "").localeCompare(a.year || "") : (a.year || "").localeCompare(b.year || "")) || Number(!!b.current) - Number(!!a.current) })
    const filtrado = !!(tipo || tema || ano || termos.length), vistos = achados.slice(0, ate), padrao = !mexeu && amplo ? (achados.length === 1 ? achados[0] : !filtrado ? achados.find((i) => i.current) : undefined)?.id : undefined, sel = aberta && achados.some((i) => i.id === aberta) ? aberta : padrao || null
    const folhas = React.useMemo(() => { const v = new Set(achados.map((i) => i.id)); return pubs.map((i) => ({ id: i.id, titulo: i.title, linha: [i.kind, i.year].filter(Boolean).join(", "), tipo: i.kind, ano: i.year, viva: v.has(i.id) })) }, [pubs, q, tipo, tema, ano])
    // índice remissivo e sugestão de grafia saem das próprias publicações
    const indice = React.useMemo(() => { const m = new Map<string, { v: string; busca: string; n: number }>(), poe = (v: string, b: string) => { const k = limpa(v); if (!k) return; const o = m.get(k); if (o) o.n++; else m.set(k, { v, busca: b, n: 1 }) }; pubs.forEach((i) => { const ja = new Set<string>(), um = (v: string, b = v) => { if (!ja.has(limpa(v))) { ja.add(limpa(v)); poe(v, b) } }; if (i.theme) um(i.theme); palavras(i.words).forEach((p) => um(p)); if (i.kind !== "Revista LADA") (i.authors || "").replace(/^organiza[çc][ãa]o:\s*/i, "").split(/\s*;\s*|\s+e\s+|\s*,\s*/).filter(Boolean).forEach((a) => { const r = autoria(a), [s, n] = r.split(", "); um(n ? `${s.split(" ").map((w) => w[0] + w.slice(1).toLowerCase()).join(" ")}, ${n}` : a, a) }) }); const g = new Map<string, { v: string; busca: string; n: number }[]>(); [...m.values()].sort((a, b) => porNome(a.v, b.v)).forEach((o) => { const l = brota(o.v) ? "" : limpa(o.v)[0].toUpperCase(); g.set(l, [...(g.get(l) || []), o]) }); return [...g] }, [pubs])
    const quis = React.useMemo(() => { if (achados.length || !termos.length) return ""; const voc = [...new Set(busca.join(" ").split(/[^a-z0-9]+/).filter((w) => w.length > 3))]; let mudou = false; const r = termos.map((t) => { if (busca.some((b) => b.includes(t))) return t; let m = "", d = t.length < 5 ? 2 : 3; voc.forEach((w) => { const k = distancia(t, w); if (k < d) { d = k; m = w } }); if (m) mudou = true; return m || t }); return mudou && pubs.some((_, i) => r.every((t) => busca[i].includes(t))) ? r.join(" ") : "" }, [q, busca, achados.length])
    React.useEffect(() => setAte(porVez), [q, tipo, tema, ano, porVez])
    // a lista de referências fica guardada neste navegador
    React.useEffect(() => { try { const g = JSON.parse(localStorage.getItem("lada:referencias") || "[]"); if (Array.isArray(g)) setLista(g.filter((x) => typeof x === "string")) } catch {} }, [])
    const separa = (id: string) => setLista((l) => { const n = l.includes(id) ? l.filter((x) => x !== id) : [...l, id]; try { localStorage.setItem("lada:referencias", JSON.stringify(n)) } catch {} return n })
    const refs = lista.map(acha).filter(Boolean).map((i) => ({ id: i!.id, ...citar(i!) })).sort((a, b) => porNome(a.txt, b.txt))
    const tAviso = React.useRef(0), diz = (k: string) => { setAviso(k); clearTimeout(tAviso.current); tAviso.current = window.setTimeout(() => setAviso(""), 2600) }, copiar = async (k: string, txt: string, html = txt) => diz((await copia(txt, html)) ? k : k + "!")
    const suave = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior
    const mostra = (id: string, rola = true) => { setMexeu(true); setAberta(id); const p = achados.findIndex((i) => i.id === id); if (p < 0) { setQ(""); setTipo(""); setTema(""); setAno("") } setAte((n) => Math.max(n, p < 0 ? pubs.length : p + 1)); if (rola) { const r = raiz.current; r?.classList.add("ja"); setTimeout(() => r?.classList.remove("ja"), 260); setTimeout(() => { const b = raiz.current?.querySelector<HTMLElement>(`[data-id="${id}"]`); if (!b) return; window.scrollTo({ top: window.scrollY + b.getBoundingClientRect().top - Math.min(170, window.innerHeight * 0.2), behavior: suave() }); b.focus({ preventScroll: true }) }, 60) } }
    const ao = (b: string) => { setTipo(""); setTema(""); setAno(""); setQ(b); setAberta(null); setMexeu(false); const r = raiz.current?.querySelector(".ac-bu"); if (r) window.scrollTo({ top: window.scrollY + r.getBoundingClientRect().top - 150, behavior: suave() }) }
    const sorteia = () => { const c = (achados.length ? achados : pubs).filter((i) => i.id !== sel); if (!c.length) return; setRajada((n) => n + 1); const id = c[Math.floor(Math.random() * c.length)].id; setSobre(id); setTimeout(() => { setSobre(""); mostra(id) }, 1100) }
    // endereço de uma publicação: ?publicacao=titulo-do-artigo
    const chegou = React.useRef(false); React.useEffect(() => { if (chegou.current || !pubs.length) return; let id: string | null = null; try { id = new URLSearchParams(window.location.search).get("publicacao") } catch {} chegou.current = true; if (id && acha(id)) setTimeout(() => mostra(id!), 500) }, [pubs])
    const endereco = (id: string) => { const u = new URL(window.location.href); u.search = `?publicacao=${id}`; u.hash = ""; return u.toString() }
    React.useEffect(() => { const f = (e: KeyboardEvent) => { const a = document.activeElement as HTMLElement | null, b = raiz.current?.getBoundingClientRect(); if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || !b || b.bottom < 0 || b.top > window.innerHeight || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || a?.isContentEditable) return; e.preventDefault(); campo.current?.focus({ preventScroll: true }); const r = campo.current?.getBoundingClientRect(); if (r && (r.top < 90 || r.bottom > window.innerHeight)) window.scrollTo({ top: window.scrollY + r.top - 170, behavior: suave() }) }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f) }, [])
    const limpar = () => { setQ(""); setTipo(""); setTema(""); setAno(""); campo.current?.focus({ preventScroll: true }) }, conta = (n: number) => (n === 1 ? "1 publicação" : `${n} publicações`)
    const anda = (e: React.KeyboardEvent) => { const bs = Array.from(raiz.current?.querySelectorAll<HTMLElement>(".ac-li") || []), k = bs.indexOf(document.activeElement as HTMLElement), c = document.activeElement === campo.current; if (e.key === "ArrowDown" && bs.length && (k >= 0 || c)) { e.preventDefault(); bs[Math.min(bs.length - 1, k + 1)].focus() } else if (e.key === "ArrowUp" && k >= 0) { e.preventDefault(); k ? bs[k - 1].focus() : campo.current?.focus() } else if (e.key === "Escape" && (k >= 0 || c)) { e.preventDefault(); if (k >= 0 && sel) { setMexeu(true); setAberta(null) } else if (q) setQ("") } }
    const vai = (e: React.MouseEvent) => { if (chamadaLink[0] !== "#") return; const a = document.getElementById(chamadaLink.slice(1)); if (a) { e.preventDefault(); a.scrollIntoView({ behavior: suave() }) } }

    const ficha = (it: (typeof pubs)[0]) => { const href = it.file || it.link, c = citar(it), dela = lista.includes(it.id), par = pubs.filter((p) => p.id !== it.id && p.theme && p.theme === it.theme).slice(0, 3), pal = palavras(it.words); return (
        <div className="ac-fi">
            <div className="ac-re">{it.abstract && <p>{it.abstract}</p>}{href ? <a className="ac-bt" href={href} target="_blank" rel="noopener noreferrer">Ler publicação</a> : <span className="ac-se">PDF em breve</span>}</div>
            <dl><div><dt>Publicado em</dt><dd>{[it.where, it.year].filter(Boolean).join(", ")}</dd></div>{(it.theme || pal.length > 0) && <div><dt>Assuntos</dt><dd>{[it.theme, ...pal].filter(Boolean).map((p, i) => <React.Fragment key={p + i}>{i > 0 && ", "}<button type="button" onClick={() => ao(p)}>{p}</button></React.Fragment>)}</dd></div>}{par.length > 0 && <div><dt>Do mesmo tema</dt><dd>{par.map((p) => <button key={p.id} type="button" className="linha" onClick={() => mostra(p.id)}>{p.title}</button>)}</dd></div>}</dl>
            <div className="ac-ci"><span>Referência em ABNT</span><p dangerouslySetInnerHTML={{ __html: c.html }} /><div><button type="button" onClick={() => copiar("c" + it.id, c.txt, c.html)}>{aviso === "c" + it.id ? "Referência copiada" : aviso === `c${it.id}!` ? "Selecione o texto e copie" : "Copiar referência"}</button><button type="button" aria-pressed={dela} onClick={() => separa(it.id)}>{dela ? "Tirar da sua lista" : "Guardar na sua lista"}</button><button type="button" onClick={() => copiar("l" + it.id, endereco(it.id))}>{aviso === "l" + it.id ? "Link copiado" : aviso === `l${it.id}!` ? "Não foi possível copiar" : "Copiar link"}</button></div></div>
        </div>
    ) }
    return (
        <div ref={raiz} className={"lada-ac " + (amplo ? "amplo" : W >= 600 ? "estreito medio" : "estreito")} onKeyDown={anda} style={{ width: "100%", color: "#173323", ["--w" as any]: W + "px", ...style }}>
            <style>{ESTILO}</style>
            <h2>{titulo}</h2>
            <form role="search" onSubmit={(e) => { e.preventDefault(); if (achados[0]) mostra(achados[0].id) }}>
                <label className="ac-bu">
                    <span className="ac-vh">Buscar nas publicações da LADA</span>
                    <input ref={campo} type="search" enterKeyHint="search" autoComplete="off" spellCheck={false} value={q} onChange={(e) => { setQ(e.target.value); setMexeu(false); setAberta(null) }} placeholder="Título, autor ou tema" />
                    {q ? <button type="button" onClick={() => { setQ(""); campo.current?.focus() }}>Limpar</button> : amplo && <small aria-hidden>Tecle / para buscar</small>}
                </label>
            </form>
            <div className="ac-fr">
                <p className="ac-fra">Mostrando <Trecho nome="Tipo" ops={ops.tipo} v={tipo} muda={setTipo} /> sobre <Trecho nome="Tema" ops={ops.tema} v={tema} muda={setTema} />, de <Trecho nome="Ano" ops={ops.ano} v={ano} muda={setAno} />, <Trecho nome="Ordem" ops={ops.ordem} v={ordem} muda={setOrdem} />.</p>
                <p className="ac-nu"><span aria-live="polite">{espera && !cms ? "Abrindo o acervo" : achados.length ? conta(achados.length) : pubs.length ? "Nada encontrado" : "Acervo em formação"}</span>{filtrado ? <button type="button" onClick={limpar}>Limpar tudo</button> : pubs.length > 1 && <button type="button" onClick={sorteia}>Sortear uma leitura</button>}</p>
            </div>
            <Galho folhas={folhas} aceso={sobre || sel || ""} rajada={rajada} escolhe={mostra} filtraAno={setAno} anoAtual={ano} />
            {apoio && <p className="ac-ap">{apoio}</p>}
            <ol className="ac-ls">
                {vistos.map((it, k) => { const novo = ordem !== "titulo" && (!k || vistos[k - 1].year !== it.year), ab = sel === it.id; return (
                    <li key={it.id} className={ab ? "aberta" : ""} onPointerEnter={(e) => e.pointerType !== "touch" && setSobre(it.id)} onPointerLeave={() => setSobre((s) => (s === it.id ? "" : s))}>
                        <h3><button type="button" className="ac-li" data-id={it.id} aria-expanded={ab} onClick={() => { setMexeu(true); setAberta(ab ? null : it.id) }}>
                            <span className="ac-an">{novo || ordem === "titulo" ? it.year : ""}</span>
                            <Folhinha tipo={it.kind} id={it.id} />
                            <span className="ac-tx"><span className="ac-no"><Marca t={it.title} termos={termos} /></span><span className="ac-qu"><Marca t={it.authors} termos={termos} /></span>{termos.length > 0 && !ab && trecho(it, termos) && <span className="ac-tc"><Marca t={trecho(it, termos)} termos={termos} /></span>}</span>
                            <span className="ac-ti"><span><Marca t={it.kind} termos={termos} />{it.current && <b>, edição atual</b>}</span><span><Marca t={it.theme} termos={termos} /></span></span>
                        </button></h3>
                        <div className="ac-do" ref={(e) => { e?.toggleAttribute("inert", !ab) }}><div>{ficha(it)}</div></div>
                    </li>
                ) })}
                {espera && !cms && [0, 1, 2, 3].map((i) => <li key={i} className="ac-vem" aria-hidden><span /><span /></li>)}
            </ol>
            {achados.length > ate && <button type="button" className="ac-ma" onClick={() => setAte((n) => n + porVez)}>Mostrar mais {Math.min(porVez, achados.length - ate)}</button>}
            {!achados.length && !espera && <div className="ac-va"><h3>{pubs.length ? (q.trim() ? `Nada encontrado para “${q.trim()}”.` : "Nenhuma publicação com essa combinação.") : "As publicações da Liga vão nascer aqui."}</h3><p>{!pubs.length ? "Artigos, edições da revista, obras coletivas e anais, com PDF e referência pronta." : quis ? <>Você quis dizer <button type="button" onClick={() => setQ(quis)}>{quis}</button>?</> : "Tente um termo mais curto, o sobrenome de quem escreveu ou um assunto do índice abaixo."}</p>{pubs.length > 0 && <button type="button" className="ac-bt" onClick={limpar}>Limpar busca e filtros</button>}</div>}
            {pubs.length > 0 && <div className="ac-pes">
                <section aria-labelledby="ac-ind"><h3 id="ac-ind">Índice remissivo</h3><div className="ac-in">{indice.map(([l, es]) => <div key={l || "-"}>{l && <span aria-hidden>{l}</span>}<ul>{es.map((e) => <li key={e.v}><button type="button" onClick={() => ao(e.busca)}>{e.v}</button>, {e.n}</li>)}</ul></div>)}</div></section>
                <section aria-labelledby="ac-ref" className="ac-rf"><h3 id="ac-ref">Sua lista de referências</h3>{refs.length ? <><ul>{refs.map((r) => <li key={r.id}><p dangerouslySetInnerHTML={{ __html: r.html }} /><button type="button" onClick={() => separa(r.id)}>Tirar</button></li>)}</ul><button type="button" className="ac-bt" onClick={() => copiar("todas", refs.map((r) => r.txt).join("\n\n"), refs.map((r) => `<p>${r.html}</p>`).join(""))}>{aviso === "todas" ? "Lista copiada" : aviso === "todas!" ? "Selecione o texto e copie" : refs.length === 1 ? "Copiar referência" : `Copiar as ${refs.length} referências`}</button></> : <p>Abra uma publicação e escolha “Guardar na sua lista”. As referências se juntam aqui em ABNT e em ordem alfabética, prontas para colar no seu trabalho.</p>}</section>
            </div>}
            {chamada && <p className="ac-pe">{chamada} {chamadaBotao && <a href={chamadaLink || "#"} onClick={vai}>{chamadaBotao}</a>}</p>}
        </div>
    )
}
Acervo.displayName = "Acervo"

const ESTILO = `
.lada-ac *{font-variant-numeric:lining-nums!important}.lada-ac,.lada-ac *{box-sizing:border-box}.lada-ac h2,.lada-ac h3,.lada-ac p,.lada-ac ol,.lada-ac ul,.lada-ac dl,.lada-ac dd{margin:0;padding:0;list-style:none}.lada-ac button,.lada-ac input{font:inherit;color:inherit;border-radius:0;letter-spacing:inherit}.lada-ac button{cursor:pointer;background:none;border:0;padding:0;text-align:inherit}
.lada-ac :focus-visible{outline:2px solid #6E5126;outline-offset:5px}.ac-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.lada-ac mark{color:inherit;background:linear-gradient(rgba(110,81,38,.3),rgba(110,81,38,.3)) 0 90%/100% .34em no-repeat}
.lada-ac h2{font:500 clamp(46px,calc(var(--w)*.074),104px)/.96 ${SERIF};letter-spacing:-.028em;text-wrap:balance}
.ac-bu{display:flex;align-items:baseline;gap:24px;margin-top:clamp(30px,calc(var(--w)*.042),58px);border-bottom:2px solid #173323;cursor:text;background:linear-gradient(#6E5126,#6E5126) 0 100%/0 2px no-repeat;transition:background-size .6s cubic-bezier(.2,.8,.2,1),border-color .6s}.ac-bu:focus-within{background-size:100% 2px;border-color:#6E5126}
.lada-ac .ac-bu input{flex:1;min-width:0;border:0;outline:none;background:transparent;padding:.06em 0 .2em;font:500 clamp(32px,calc(var(--w)*.047),64px)/1.1 ${SERIF};letter-spacing:-.02em;caret-color:#5E1F22;appearance:none;-webkit-appearance:none}.ac-bu input::placeholder{color:rgba(23,51,35,.62);opacity:1}.ac-bu input::-webkit-search-cancel-button{display:none}.ac-bu small,.lada-ac .ac-bu button{flex:none;font:400 17px ${SANS}}.lada-ac .ac-bu button{font-weight:500;padding:12px 0;text-decoration:underline;text-underline-offset:.3em}
.ac-fr{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:14px 60px;margin-top:24px;position:relative;z-index:3}.ac-fra{font:500 clamp(23px,calc(var(--w)*.0215),28px)/1.6 ${SERIF};max-width:100%}.ac-nu{font:400 17px/1.5 ${SANS};display:flex;flex-wrap:wrap;gap:6px 26px}.ac-nu button,.ac-ma,.ac-va p button,.ac-ci button,.ac-rf li button{font-weight:500!important;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.3em;transition:text-underline-offset .25s}.ac-nu button:hover,.ac-ma:hover,.ac-va p button:hover,.ac-ci button:hover,.ac-rf li button:hover{text-underline-offset:.14em}
.ac-tr{position:relative;display:inline-block}.lada-ac .ac-tr>button{font-weight:600;line-height:1.24;border-bottom:1.5px solid rgba(23,51,35,.5);transition:border-color .25s,color .25s;max-width:100%}.lada-ac .ac-tr>button:after{content:"";display:inline-block;width:.36em;height:.36em;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-.22em) rotate(45deg);margin:0 .1em 0 .36em;transition:transform .3s}.lada-ac .ac-tr>button[aria-expanded=true]:after{transform:translateY(0) rotate(225deg)}.lada-ac .ac-tr>button:hover,.lada-ac .ac-tr>button[aria-expanded=true]{border-color:#173323}.lada-ac .ac-tr>button.cheio{color:#5E1F22;border-color:#5E1F22}
.lada-ac .ac-tr ul{position:absolute;z-index:9;left:0;top:calc(100% + 10px);width:max-content;min-width:290px;max-width:min(440px,var(--w));max-height:min(430px,60vh);overflow:auto;background:#173323;color:#F1EEDF;padding:10px 0;outline:none;animation:ac-desce .28s cubic-bezier(.2,.8,.2,1)}@keyframes ac-desce{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0)}}.ac-tr li{display:flex;align-items:center;gap:12px;padding:9px 22px;font:500 23px/1.25 ${SERIF};cursor:pointer;white-space:nowrap}.ac-tr li span:not(.ac-fo){white-space:normal}.ac-tr li small{margin-left:auto;padding-left:26px;font:400 17px ${SANS};opacity:.8}.ac-tr li.aqui{background:#2F5340}.ac-tr li[aria-selected=true]{color:#E3C78F}.ac-tr li[aria-disabled=true]{opacity:.45;cursor:default}.ac-tr li .ac-fo{width:34px;height:34px;filter:brightness(1.45)}
.ac-ga{position:relative;margin-top:calc(var(--w)*-.017)}.estreito .ac-ga{margin-top:6px}.ac-ga canvas{position:absolute;left:0;top:0;touch-action:pan-y}.ac-eti{position:absolute;width:320px;text-align:center;pointer-events:none;display:grid;gap:2px;justify-items:center;z-index:2;animation:ac-surge .25s}@keyframes ac-surge{from{opacity:0}}.ac-eti strong,.ac-eti span{background:#173323;color:#F1EEDF;padding:5px 14px;box-decoration-break:clone;-webkit-box-decoration-break:clone}.ac-eti strong{font:600 22px/1.2 ${SERIF};text-wrap:balance;padding:9px 16px 10px}.ac-eti span{font:400 16px/1.3 ${SANS}}
.ac-anos button{position:absolute;bottom:0;transform:translateX(-50%);text-decoration:underline;text-decoration-color:transparent;text-underline-offset:.2em;text-decoration-thickness:1.5px;transition:text-decoration-color .25s}.ac-anos button:hover,.ac-anos button[aria-pressed=true]{text-decoration-color:currentColor}.lada-ac .ac-anos button{font:500 clamp(25px,2.1vw,36px)/1 ${SERIF};letter-spacing:-.02em;color:#5F4520;padding:10px}.lada-ac .ac-anos button[aria-pressed=true]{color:#5E1F22}
.ac-ap{font:400 18px/1.5 ${SANS};max-width:620px;margin:26px 0 24px!important;text-wrap:pretty}.amplo .ac-ap{position:relative;z-index:1;max-width:310px;margin:-92px 0 54px!important}
.ac-ls>li{border-top:1px solid rgba(23,51,35,.28);transition:opacity .35s}.ac-ls>li:last-child{border-bottom:1px solid rgba(23,51,35,.28)}@media(hover:hover){.ac-ls:has(>li:hover)>li:not(:hover):not(.aberta){opacity:.45}}
.lada-ac .ac-li{display:grid;grid-template-columns:116px 84px minmax(0,1fr) 250px;align-items:center;gap:0 22px;width:100%;padding:24px 0;font:400 17px/1.4 ${SANS}}.ac-an{font:500 40px/1 ${SERIF};letter-spacing:-.02em;color:#5F4520;align-self:start;padding-top:12px}
.ac-fo{flex:none;display:block;width:84px;height:84px;background-size:400% 200%;transform:rotate(var(--g)) scaleX(var(--f));transform-origin:50% 92%;transition:transform .7s cubic-bezier(.2,1.3,.3,1)}.ac-tr .ac-fo{transform:rotate(40deg);transform-origin:50% 50%}.ac-li:hover .ac-fo{transform:rotate(calc(var(--g) - 26deg)) scaleX(var(--f)) scale(1.1)}.amplo .aberta .ac-fo{transform:translate(-22px,112px) rotate(-14deg) scaleX(var(--f)) scale(2.3)}
.ac-tx{display:grid;gap:5px;min-width:0}.ac-no{font:600 clamp(25px,calc(var(--w)*.0265),35px)/1.1 ${SERIF};letter-spacing:-.012em;overflow-wrap:anywhere;text-wrap:pretty}.ac-qu{font:400 18px/1.4 ${SANS}}.ac-tc{font:500 21px/1.35 ${SERIF};max-width:640px;margin-top:4px}.ac-ti{display:grid;gap:2px;font:400 17px/1.4 ${SANS}}.ac-ti b{font-weight:500;color:#5E1F22}
.ac-do{display:grid;grid-template-rows:0fr;transition:grid-template-rows .6s cubic-bezier(.2,.8,.2,1)}.ja .ac-do{transition:none}.ac-do>div{overflow:hidden;min-height:0;opacity:0;transition:opacity .4s}.aberta .ac-do{grid-template-rows:1fr}.aberta .ac-do>div{opacity:1}
.ac-fi{display:grid;gap:30px;padding:8px 0 44px}.amplo .ac-fi{grid-template-columns:minmax(0,1fr) 250px;gap:40px clamp(40px,calc(var(--w)*.06),84px);padding:12px 0 58px 244px}.ac-re{display:grid;gap:28px;justify-items:start;align-content:start}.ac-re p{font:500 clamp(22px,calc(var(--w)*.0195),25px)/1.42 ${SERIF};max-width:600px;text-wrap:pretty}
.lada-ac .ac-bt{display:inline-block;background:#173323;color:#F4EFE3;font:500 18px/1.2 ${SANS};padding:17px 30px;border-radius:0 22px 0 22px;text-decoration:none;transition:border-radius .5s cubic-bezier(.2,.8,.2,1),background .3s}.lada-ac .ac-bt:hover{border-radius:22px 0 22px 0;background:#2C4934}.ac-se{font:400 17px ${SANS}}
.ac-fi dl{display:grid;gap:16px;align-content:start}.ac-fi dt,.ac-ci>span{font:400 16px/1.4 ${SANS};color:rgba(23,51,35,.82)}.ac-fi dd{font:600 22px/1.3 ${SERIF}}.ac-fi dd button{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.2em;overflow-wrap:anywhere}.ac-fi dd button:hover{text-decoration-thickness:2px}.ac-fi dd .linha{display:block;margin-bottom:5px!important}
.ac-ci{grid-column:1/-1;display:grid;gap:8px}.ac-ci p,.ac-rf li p{font:400 18px/1.55 ${SANS};overflow-wrap:anywhere;max-width:820px}.ac-ci>div{display:flex;flex-wrap:wrap;gap:10px 30px;margin-top:6px;font:500 17px ${SANS}}.lada-ac .ac-ci button{padding:8px 0}
.lada-ac .ac-ma{font:500 19px ${SANS};display:block;margin-top:26px;padding:10px 0}.ac-va{border-top:1px solid rgba(23,51,35,.28);padding:40px 0 10px;display:grid;gap:14px;justify-items:start}.ac-va h3{font:600 clamp(30px,calc(var(--w)*.034),44px)/1.1 ${SERIF};letter-spacing:-.015em;overflow-wrap:anywhere}.ac-va p{font:400 19px/1.5 ${SANS};max-width:560px;margin-bottom:12px!important}
.ac-vem{display:flex;flex-direction:column;gap:14px;padding:34px 0 34px 244px;animation:ac-pulsa 1.4s ease-in-out infinite alternate}.estreito .ac-vem{padding-left:0}.ac-vem span{height:26px;width:52%;background:rgba(23,51,35,.16)}.ac-vem span+span{height:14px;width:26%}@keyframes ac-pulsa{to{opacity:.45}}
.ac-pes{display:grid;gap:64px;margin-top:clamp(70px,calc(var(--w)*.085),118px)}.amplo .ac-pes{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:clamp(60px,calc(var(--w)*.09),130px)}.ac-pes h3{font:600 clamp(32px,calc(var(--w)*.033),44px)/1.05 ${SERIF};letter-spacing:-.02em;margin-bottom:26px!important}
.ac-in{columns:3 190px;column-gap:40px}.ac-in>div{break-inside:avoid;display:grid;grid-template-columns:34px minmax(0,1fr);padding-bottom:18px}.ac-in>div>span{font:500 30px/1.05 ${SERIF};color:#5F4520}.ac-in ul{grid-column:2}.ac-in li{font:400 18px/1.35 ${SANS};padding:4px 0;overflow-wrap:anywhere}.ac-in button{text-decoration:underline;text-decoration-color:transparent;text-underline-offset:.22em;transition:text-decoration-color .2s}.ac-in button:hover{text-decoration-color:currentColor}
.ac-rf>p{font:400 18px/1.55 ${SANS};max-width:440px;text-wrap:pretty}.ac-rf ul{margin-bottom:28px!important}.ac-rf li{padding:0 0 16px;font:500 16px ${SANS}}.lada-ac .ac-rf li button{padding:6px 0}
.ac-pe{margin-top:clamp(56px,calc(var(--w)*.06),84px)!important;font:500 clamp(23px,calc(var(--w)*.0215),28px)/1.5 ${SERIF}}.ac-pe a{color:inherit;text-underline-offset:.2em;text-decoration-thickness:1px}.ac-pe a:hover{text-decoration-thickness:2px}
.estreito .ac-li{grid-template-columns:54px minmax(0,1fr);gap:0 16px;padding:20px 0;align-items:start}.estreito .ac-an{grid-column:1/-1;padding:0 0 10px;font-size:34px}.estreito .ac-an:empty{display:none}.estreito .ac-fo{width:54px;height:54px}.estreito .ac-ti{grid-column:2;display:block;margin-top:6px}.estreito .ac-ti span+span:not(:empty):before{content:", "}.estreito .ac-tr li .ac-fo{width:34px;height:34px}.estreito .ac-fra{line-height:1.7}.estreito .ac-tr{position:static}.lada-ac.estreito .ac-tr ul{left:0;right:0;top:auto;margin-top:8px;transform:none!important}
@media(prefers-reduced-motion:reduce){.lada-ac *{animation:none!important;transition:none!important}}
`
const pub = (title: string, authors: string, kind: string, theme: string, year: string, mais: Partial<Item> = {}) => ({ title, authors, kind, theme, year, abstract: "[Resumo da publicação em até cinco linhas.]", words: "[Palavra-chave]", where: "", link: "", current: false, citation: "", ...mais })
addPropertyControls(Acervo, {
    fonte: { type: ControlType.Enum, title: "Origem", options: ["cms", "painel"], optionTitles: ["Coleção do CMS", "Lista abaixo"], defaultValue: "cms", displaySegmentedControl: true, description: "Coleção do CMS: quem administra publica em CMS, Publicações, sem mexer nesta página." },
    titulo: { type: ControlType.String, title: "Título", defaultValue: "Pesquise o que a Liga publica." },
    apoio: { type: ControlType.String, title: "Apoio", displayTextArea: true, defaultValue: "Cada folha deste galho é uma publicação da Liga. As mais novas nascem na ponta." },
    items: {
        type: ControlType.Array, title: "Publicações", description: "Só aparecem se a coleção do CMS estiver vazia.",
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Título", defaultValue: "[Título do artigo científico]" },
                authors: { type: ControlType.String, title: "Autoria", defaultValue: "[Autor(a)]", description: "Nome e sobrenome. Separe por ponto e vírgula." },
                kind: { type: ControlType.Enum, title: "Tipo", options: TIPOS, defaultValue: "Artigo" },
                theme: { type: ControlType.String, title: "Tema", defaultValue: "Clima" },
                year: { type: ControlType.String, title: "Ano", defaultValue: "2027" },
                abstract: { type: ControlType.String, title: "Resumo", displayTextArea: true, defaultValue: "[Resumo da publicação em até cinco linhas.]" },
                words: { type: ControlType.String, title: "Palavras-chave", defaultValue: "", description: "Separe por ponto e vírgula. Entram no índice remissivo." },
                where: { type: ControlType.String, title: "Volume e páginas", defaultValue: "", description: "Ex.: v. 1, n. 1, p. 10-32. Em anais, o nome do evento." },
                file: { type: ControlType.File, title: "PDF", allowedFileTypes: ["pdf"] },
                link: { type: ControlType.Link, title: "ou link" },
                current: { type: ControlType.Boolean, title: "Edição atual", defaultValue: false },
                citation: { type: ControlType.String, title: "Citação pronta", displayTextArea: true, defaultValue: "", description: "Vazio: o site monta em ABNT." },
            },
        },
        defaultValue: [
            pub("Revista LADA, edição nº [00]", "Liga Acadêmica de Direito Ambiental da PUC-SP", "Revista LADA", "[Tema da edição]", "2027", { current: true, abstract: "Artigos selecionados por chamada pública, revisados pela Liga." }),
            pub("[Título do artigo científico]", "[Autor(a)] e [Autor(a)]", "Artigo", "Clima", "2027"), pub("[Título da obra coletiva]", "Organização: [Nome]", "Obra coletiva", "Biodiversidade", "2026"),
            pub("[Título do artigo científico]", "[Autor(a)]", "Artigo", "Biodiversidade", "2026"), pub("[Título do resumo apresentado]", "[Autor(a)]", "Anais de evento", "Clima", "2026"),
        ],
    },
    porVez: { type: ControlType.Number, title: "Por vez", defaultValue: 10, min: 3, max: 30, step: 1, displayStepper: true },
    chamada: { type: ControlType.String, title: "Chamada", defaultValue: "Quer publicar com a Liga?" },
    chamadaBotao: { type: ControlType.String, title: "Texto do link", defaultValue: "Ver chamadas abertas na agenda" },
    chamadaLink: { type: ControlType.String, title: "Destino", defaultValue: "#agenda" },
})
