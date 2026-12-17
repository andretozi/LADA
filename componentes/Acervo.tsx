// Pesquisa da produção da LADA. O acervo é um tronco sem fim que se arrasta para os lados: cada trecho é um ano, entalhado na casca, e cada publicação é uma folha.
// Entrou publicação nova, o tronco cresce e nasce uma folha. Filtros e índice remissivo ficam numa folha de herbário que abre pelo ícone de filtro.
// As publicações vêm da coleção "Publicações" do CMS do Framer (componente PublicacaoCMS) ou, se ela estiver vazia, da lista deste painel.
import * as React from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const FOLHAS = "https://framerusercontent.com/images/mLf3dTfx7yqEw8EVJBMtLJRiQJM.webp" // 8 folhas, 4 por linha, na luz desta seção
const TRONCO = "https://framerusercontent.com/images/1MdHtxXUMW2unc7d7GJKXWdvtc0.webp" // emenda nele mesmo
const RAMOS = "https://framerusercontent.com/images/ndG8SipU7zwo206u09lLrdONk.webp" // 8 raminhos de pé, base embaixo
const PAPEL = "https://framerusercontent.com/images/jEGx6ikVZLjsgUvYCH0wE702GI.webp"
/** Medidas do tronco e contorno de cima e de baixo (fração da altura) em 64 pontos, para os ramos saírem da casca. */
const TR = {"L":3612,"H":364,"top":[0.107,0.102,0.085,0.069,0.074,0.069,0.071,0.08,0.08,0.063,0.058,0.085,0.102,0.107,0.107,0.115,0.118,0.11,0.113,0.126,0.124,0.126,0.118,0.121,0.118,0.11,0.085,0.091,0.099,0.099,0.099,0.085,0.085,0.074,0.077,0.088,0.088,0.088,0.082,0.071,0.077,0.102,0.113,0.124,0.129,0.124,0.135,0.137,0.146,0.143,0.14,0.132,0.14,0.135,0.129,0.126,0.115,0.093,0.088,0.107,0.118,0.115,0.115,0.11],"bot":[0.871,0.871,0.863,0.86,0.863,0.871,0.865,0.86,0.863,0.868,0.876,0.885,0.912,0.907,0.896,0.898,0.904,0.898,0.907,0.904,0.912,0.929,0.92,0.907,0.893,0.893,0.887,0.887,0.893,0.879,0.865,0.86,0.86,0.846,0.846,0.857,0.852,0.857,0.874,0.887,0.879,0.874,0.882,0.887,0.893,0.901,0.898,0.898,0.901,0.901,0.909,0.907,0.893,0.887,0.885,0.887,0.893,0.904,0.912,0.882,0.876,0.865,0.865,0.868],"ramos":[[-0.0,0.867],[0.0,0.867],[0.0,0.867],[-0.0,0.867],[-0.0,0.867],[0.0,0.867],[0.0,0.867],[-0.0,0.867]]}
/** Algarismos da Cormorant Garamond em curvas, para entalhar sem depender da fonte carregada: [largura, desenho] em 1000 por corpo. */
const ALG: Record<string, [number, string]> = {"0":[501,"M251 13Q186 13 139 -26Q92 -66 66 -140Q40 -213 40 -313Q40 -413 66 -486Q92 -558 140 -598Q187 -637 253 -637Q317 -637 364 -597Q410 -557 435 -484Q460 -411 460 -310Q460 -211 434 -138Q409 -65 362 -26Q316 13 251 13ZM263 -6Q297 -6 318 -38Q339 -69 348 -134Q358 -199 358 -298Q358 -411 344 -482Q331 -553 306 -586Q280 -619 242 -619Q208 -619 186 -586Q163 -553 152 -487Q141 -421 141 -320Q141 -214 154 -144Q168 -74 195 -40Q222 -6 263 -6Z"],"1":[391,"M53 0Q51 0 51 -6Q51 -12 53 -12Q95 -12 118 -17Q141 -22 151 -37Q161 -52 161 -81V-454Q161 -521 129 -521Q116 -521 97 -512Q78 -502 52 -484Q49 -482 46 -487Q42 -492 45 -493L237 -632Q241 -634 244 -634Q250 -634 250 -628V-81Q250 -52 258 -37Q267 -22 291 -17Q315 -12 358 -12Q361 -12 361 -6Q361 0 358 0Q328 0 288 -1Q248 -2 205 -2Q164 -2 124 -1Q83 0 53 0Z"],"2":[445,"M39 0Q35 0 30 -10Q24 -19 28 -23Q86 -96 132 -155Q179 -214 212 -264Q244 -315 261 -361Q278 -407 278 -454Q278 -522 248 -551Q218 -580 170 -580Q122 -580 90 -554Q58 -529 46 -484Q45 -482 40 -483Q34 -484 35 -487Q47 -556 96 -596Q144 -636 216 -636Q292 -636 332 -593Q372 -550 372 -483Q372 -435 353 -390Q334 -345 304 -304Q273 -262 238 -224Q203 -186 170 -152Q138 -117 116 -88Q112 -81 121 -81Q201 -81 252 -83Q302 -85 330 -92Q357 -99 367 -113Q377 -127 378 -151Q378 -154 384 -154Q389 -154 389 -151V-11Q389 -7 387 -4Q385 0 380 0Q330 0 271 0Q212 0 152 0Q92 0 39 0Z"],"3":[435,"M201 12Q106 12 37 -63Q35 -67 40 -71Q44 -75 47 -71Q71 -47 104 -36Q138 -24 167 -24Q215 -24 244 -44Q272 -63 284 -96Q297 -128 297 -167Q297 -208 283 -242Q269 -276 234 -297Q198 -318 133 -318Q129 -318 128 -324Q128 -331 133 -331Q190 -331 222 -348Q253 -366 266 -396Q278 -426 278 -465Q278 -531 250 -560Q222 -588 177 -588Q140 -588 103 -570Q66 -551 48 -511Q47 -508 41 -510Q35 -513 36 -515Q58 -570 106 -603Q153 -636 216 -636Q263 -636 298 -618Q333 -600 352 -568Q371 -537 371 -497Q371 -457 352 -420Q334 -384 298 -358Q263 -332 214 -322L216 -330Q275 -335 314 -313Q354 -291 374 -254Q395 -217 395 -175Q395 -119 370 -77Q346 -35 302 -12Q259 12 201 12Z"],"4":[472,"M350 -81Q350 -52 354 -37Q359 -22 373 -17Q387 -12 415 -12Q417 -12 417 -6Q417 0 415 0Q393 0 365 -1Q337 -2 304 -2Q265 -2 232 -1Q198 0 170 0Q168 0 168 -6Q168 -12 170 -12Q211 -12 230 -16Q249 -20 254 -35Q260 -50 260 -81V-508L299 -538L72 -220Q66 -213 77 -213Q152 -213 208 -214Q263 -214 312 -216Q362 -217 418 -219Q421 -219 422 -208Q422 -198 422 -188Q421 -177 418 -177Q366 -180 310 -182Q254 -183 185 -184Q116 -184 22 -184Q18 -184 15 -188Q12 -191 15 -195L335 -630Q337 -633 344 -632Q350 -631 350 -626Z"],"5":[448,"M80 -333Q68 -333 70 -345L102 -613Q103 -620 105 -622Q107 -625 115 -625Q207 -625 258 -626Q308 -626 332 -628Q355 -631 363 -637Q371 -643 376 -654Q377 -656 382 -656Q387 -655 386 -651L371 -555Q368 -543 364 -540Q359 -536 346 -536L137 -541Q124 -541 121 -527L98 -346ZM58 -71Q80 -47 110 -36Q141 -24 173 -24Q244 -24 276 -68Q307 -111 307 -177Q307 -251 272 -298Q236 -346 163 -346Q135 -346 112 -340Q90 -335 80 -333Q78 -333 80 -344Q82 -354 83 -355Q97 -360 132 -369Q166 -378 208 -378Q298 -378 351 -330Q404 -281 404 -188Q404 -123 377 -78Q350 -33 304 -10Q259 12 202 12Q155 12 118 -7Q81 -26 49 -63Q47 -67 52 -71Q56 -75 58 -71Z"],"6":[493,"M299 -340Q347 -340 381 -318Q415 -297 434 -260Q452 -223 452 -177Q452 -122 426 -78Q401 -35 356 -11Q311 13 254 13Q190 13 146 -17Q102 -47 80 -102Q57 -156 57 -228Q57 -299 78 -370Q100 -441 142 -500Q183 -558 243 -595Q303 -632 381 -636Q384 -636 386 -632Q387 -627 383 -626Q326 -610 282 -572Q239 -534 210 -481Q182 -428 168 -366Q154 -303 154 -238Q154 -190 162 -148Q169 -106 184 -74Q200 -43 222 -26Q245 -8 275 -8Q319 -8 337 -47Q355 -86 355 -149Q355 -226 332 -266Q309 -307 263 -307Q250 -307 233 -303Q216 -299 200 -286Q197 -284 194 -288Q190 -291 191 -294Q211 -317 239 -328Q267 -340 299 -340Z"],"7":[429,"M206 -23Q202 -10 198 -5Q194 0 183 0H112Q106 0 102 -4Q98 -8 101 -14L335 -534Q339 -541 331 -541Q246 -541 192 -540Q139 -539 109 -535Q79 -531 64 -524Q50 -516 44 -504Q39 -492 33 -473Q32 -470 26 -471Q21 -472 22 -476L62 -651Q64 -654 70 -654Q75 -653 74 -650Q70 -634 79 -630Q88 -625 121 -625Q136 -625 167 -625Q198 -625 237 -625Q276 -625 316 -625Q355 -625 386 -625Q391 -625 394 -620Q397 -615 395 -612Z"],"8":[493,"M273 -339Q299 -370 312 -411Q324 -452 324 -497Q324 -558 302 -587Q279 -616 240 -616Q205 -616 188 -594Q171 -571 171 -537Q171 -496 190 -466Q209 -437 241 -414Q273 -391 310 -368Q346 -346 380 -320Q414 -293 436 -256Q458 -218 458 -164Q458 -111 430 -71Q401 -31 354 -9Q306 13 246 13Q180 13 134 -11Q89 -35 64 -76Q40 -116 40 -163Q40 -218 68 -260Q96 -302 138 -330Q179 -359 222 -372L227 -364Q185 -338 162 -296Q139 -254 139 -186Q139 -132 155 -92Q171 -52 200 -30Q230 -8 270 -8Q320 -8 346 -42Q371 -75 371 -128Q371 -178 350 -212Q329 -245 296 -270Q263 -294 227 -315Q192 -337 162 -360Q132 -383 113 -414Q94 -446 94 -491Q94 -542 118 -574Q142 -605 180 -620Q218 -636 257 -636Q301 -636 335 -620Q369 -603 388 -574Q408 -546 408 -509Q408 -454 370 -408Q332 -363 278 -333Z"],"9":[489,"M196 -285Q148 -285 112 -308Q77 -330 58 -370Q40 -409 40 -457Q40 -510 66 -550Q92 -591 137 -614Q182 -636 239 -636Q303 -636 347 -606Q391 -577 414 -522Q437 -468 437 -395Q437 -325 415 -254Q393 -183 350 -124Q307 -66 245 -29Q183 8 104 13Q100 13 99 8Q98 3 101 2Q161 -14 206 -52Q250 -89 280 -142Q310 -195 324 -258Q339 -320 339 -385Q339 -433 331 -475Q323 -517 308 -548Q293 -580 270 -598Q248 -615 218 -615Q174 -615 156 -578Q138 -540 138 -477Q138 -399 162 -358Q187 -317 234 -317Q247 -317 262 -321Q278 -325 293 -336Q297 -339 300 -334Q304 -330 302 -327Q262 -285 196 -285Z"]}
const TIPOS = ["Artigo", "Revista LADA", "Obra coletiva", "Anais de evento"]
const PLURAL: Record<string, string> = { Artigo: "Artigos", "Revista LADA": "Revista LADA", "Obra coletiva": "Obras coletivas", "Anais de evento": "Anais de evento" }
const ESPECIE: Record<string, number> = { Artigo: 1, "Revista LADA": 4, "Obra coletiva": 0, "Anais de evento": 2 } // a forma da folha diz o tipo
interface Item { slug?: string; title: string; authors: string; kind: string; theme: string; year: string; abstract?: string; where?: string; words?: string; current?: boolean; file?: string; link?: string; citation?: string }
interface Props { titulo: string; fonte: "cms" | "painel"; items: Item[]; chamadaBotao: string; chamadaLink: string; porVez: number; style?: React.CSSProperties }

const limpa = (s: string) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
const rotulo = (s: string) => limpa(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
const semente = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296 }
const entre = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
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
/** Entradas do índice remissivo de uma publicação: tema, palavras-chave e quem escreveu. */
function entradas(i: Item) {
    const m = new Map<string, { k: string; v: string; tema: boolean }>(), um = (v: string, tema = false) => { const k = limpa(v); if (k && !m.has(k)) m.set(k, { k, v, tema }) }
    if (i.theme) um(i.theme, true); palavras(i.words).forEach((p) => um(p))
    if (i.kind !== "Revista LADA") (i.authors || "").replace(/^organiza[çc][ãa]o:\s*/i, "").split(/\s*;\s*|\s+e\s+|\s*,\s*/).filter(Boolean).forEach((a) => { const [s, n] = autoria(a).split(", "); um(n ? `${s.split(" ").map((w) => w[0] + w.slice(1).toLowerCase()).join(" ")}, ${n}` : a) })
    return [...m.values()]
}
/** Trecho do resumo (ou a palavra-chave) em que o termo aparece, quando ele não está à vista no título, na autoria nem no tipo. */
function trecho(i: Item, termos: string[]) {
    const visto = limpa([i.title, i.authors, i.kind, i.year].join(" ")), falta = termos.find((t) => !visto.includes(t)); if (!falta) return ""
    if (limpa(i.theme).includes(falta)) return i.theme
    const r = i.abstract || "", k = limpa(r).indexOf(falta); if (k < 0) return palavras(i.words).find((w) => limpa(w).includes(falta)) || ""
    let a = Math.max(0, k - 70), b = Math.min(r.length, k + 110); if (a) a = r.indexOf(" ", a) + 1; if (b < r.length) b = Math.max(k + falta.length, r.lastIndexOf(" ", b)); return (a ? "… " : "") + r.slice(a, b) + (b < r.length ? " …" : "")
}
/** Copia com o negrito da ABNT preservado. Devolve false se o navegador não deixar. */
async function copia(txt: string, html: string) {
    try { if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) { await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([txt], { type: "text/plain" }), "text/html": new Blob([html], { type: "text/html" }) })]); return true } } catch {}
    try { await navigator.clipboard.writeText(txt); return true } catch {}
    try { const a = document.createElement("textarea"); a.value = txt; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok } catch { return false }
}
/** A folha que identifica cada tipo de publicação. */
const Folhinha = ({ tipo }: { tipo: string }) => { const e = especie(tipo); return <span className="ac-fo" aria-hidden style={{ backgroundImage: `url("${FOLHAS}")`, backgroundPosition: `${((e % 4) / 3) * 100}% ${Math.floor(e / 4) * 100}%` }} /> }
const Traco = ({ d }: { d: string }) => <svg aria-hidden viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

// ---------- o tronco ----------
const curvas: Record<string, Path2D> = {}
const largura = (t: string, px: number) => [...t].reduce((s, c) => s + (ALG[c]?.[0] || 260), 0) * (px / 1000)
/** Escreve números com as curvas da fonte, centrados em cx, com a base em y. */
function numeros(x: CanvasRenderingContext2D, t: string, cx: number, y: number, px: number) { let a = cx - largura(t, px) / 2; for (const c of t) { const g = ALG[c]; if (g) { const p = curvas[c] || (curvas[c] = new Path2D(g[1])); x.save(); x.translate(a, y); x.scale(px / 1000, px / 1000); x.fill(p); x.restore() } a += (g?.[0] || 260) * (px / 1000) } }
/** Entalha um ano em corte de formão: um sulco em V, com a parede de cima na sombra, a de baixo pegando a luz e um vinco no meio. */
function entalha(t: string, px: number) {
    const m = Math.ceil(px * 0.08), w = Math.ceil(largura(t, px)) + m * 2, h = Math.ceil(px * 0.66) + m * 2, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true })!; x.fillStyle = x.strokeStyle = "#fff"; numeros(x, t, w / 2, h - m, px)
    const im = x.getImageData(0, 0, w, h), a = im.data, f = px / 190, N = w * h, q = new Float32Array(N), no = (X: number, Y: number) => { const i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, r = (p: number, s: number) => { const n = Math.sin(p * 127.1 + s * 311.7) * 43758.5453; return n - Math.floor(n) }, U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v); return (r(i, j) * (1 - U) + r(i + 1, j) * U) * (1 - V) + (r(i, j + 1) * (1 - U) + r(i + 1, j + 1) * U) * V - 0.5 }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = Math.round(i + no(i / (14 * f), j / (9 * f)) * 3 * f), Y = Math.round(j + no(i / (10 * f) + 40, j / (13 * f)) * 3 * f); q[j * w + i] = X < 0 || Y < 0 || X >= w || Y >= h ? 0 : a[(Y * w + X) * 4 + 3] / 255 }
    // distância até a borda, por dentro e por fora
    const dist = (dentro: boolean) => { const D = new Float32Array(N); for (let k = 0; k < N; k++) D[k] = q[k] > 0.5 === dentro ? 1e4 : 0; const v = (k: number, o: number, e: number) => { if (D[o] + e < D[k]) D[k] = D[o] + e }; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; v(k, k - 1, 1); v(k, k - w, 1); v(k, k - w - 1, 1.414); v(k, k - w + 1, 1.414) } for (let j = h - 2; j > 0; j--) for (let i = w - 2; i > 0; i--) { const k = j * w + i; v(k, k + 1, 1); v(k, k + w, 1); v(k, k + w + 1, 1.414); v(k, k + w - 1, 1.414) } return D }, I = dist(true), E = dist(false), S = Math.max(1, Math.round(1.6 * f))
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const k = j * w + i, g = (o: Float32Array) => { const z = (p: number, r: number) => o[Math.min(h - 1, Math.max(0, r)) * w + Math.min(w - 1, Math.max(0, p))], gx = z(i + S, j) - z(i - S, j), gy = z(i, j + S) - z(i, j - S), l = Math.hypot(gx, gy) || 1; return -(gx * 0.42 + gy * 0.9) / l }, v = q[k], luz = v > 0 ? g(I) : 0, fo = v < 1 ? g(E) : 0, ch = 0.5 + no(i / (3 * f), j / (1.6 * f)), fd = Math.min(1, I[k] / (9 * f))
        let R: number, G: number, B: number, A: number
        if (luz > 0) { const e = luz * (0.62 + ch * 0.3) * (1 - fd * 0.35); R = 24 + 128 * e; G = 44 + 134 * e; B = 33 + 100 * e; A = 0.8 } else { const e = -luz; R = 20 - 10 * e; G = 38 - 16 * e; B = 28 - 14 * e; A = 0.74 + 0.16 * e }
        const r2 = Math.max(0, 1 - E[k] / (4.5 * f)), bo = v < 1 ? r2 * r2 : 0, Af = fo < 0 ? bo * -fo * 0.5 : bo * fo * 0.42, cl = fo < 0 // lábio de baixo claro, o de cima escurece
        const Am = A * v + Af * (1 - v); a[k * 4] = v > 0.5 ? R : cl ? 206 : 14; a[k * 4 + 1] = v > 0.5 ? G : cl ? 220 : 30; a[k * 4 + 2] = v > 0.5 ? B : cl ? 184 : 21; a[k * 4 + 3] = Am * 255
    }
    x.putImageData(im, 0, 0); return c
}
interface Folha { id: string; titulo: string; linha: string; tipo: string; ano: string }
interface No { id: string; X: number; tX: number; baixo: boolean; fundo: boolean; r: number; rv: number; comp: number; ang: number; g: number; e: number; tam: number; vira: number; h: number; s: number; vs: number; a: number; va: number; o: number; espera: number; sai: boolean; x: number; y: number; dir: number }
const SOBRA = 46
const contorno = (v: number[], u: number) => { const p = (((u % 1) + 1) % 1) * v.length - 0.5, i = Math.floor(p), k = p - i, n = v.length; return v[(i + n) % n] * (1 - k) + v[(i + 1) % n] * k }
/** O tronco, as folhas e a régua dos anos. Quem usa leitor de tela tem a lista logo abaixo, com tudo o que está aqui. */
function Tronco({ folhas, aceso, escolhe, W }: { folhas: Folha[]; aceso: string; escolhe: (id: string) => void; W: number }) {
    const caixa = React.useRef<HTMLDivElement>(null), tela = React.useRef<HTMLCanvasElement>(null), regua = React.useRef<HTMLCanvasElement>(null), [larg, setL] = React.useState(0), L = larg, [sobre, setSobre] = React.useState<{ id: string; x: number; y: number; cima: boolean } | null>(null), [vista, setVista] = React.useState({ ano: "", ini: false, fim: true })
    const V = React.useRef({ pos: 0, vel: 0, alvo: null as number | null, desl: 0, aceso, escolhe, sobre: "", pega: false, acorda: () => {}, primeira: true, chave: "", max: 0, viu: false, t: 0 }), talhos = React.useRef(new Map<string, HTMLCanvasElement>()), nos = React.useRef<No[]>([]), marcas = React.useRef<{ ano: string; X: number; o: number; vai: number }[]>([]), img = React.useRef<Record<string, HTMLImageElement>>({})
    V.current.aceso = aceso; V.current.escolhe = escolhe
    // o tronco atravessa a janela de ponta a ponta
    React.useLayoutEffect(() => { const c = caixa.current; if (!c) return; const pai = c.parentElement!, parado = RenderTarget.current() === RenderTarget.canvas, m = () => { if (parado) { setL(pai.offsetWidth); return } const l = document.documentElement.clientWidth; c.style.width = l + "px"; c.style.marginLeft = -pai.getBoundingClientRect().left + "px"; setL(l) }; m(); const o = new ResizeObserver(m); o.observe(pai); window.addEventListener("resize", m); return () => { o.disconnect(); window.removeEventListener("resize", m) } }, [])
    const chave = folhas.map((f) => f.id + f.tipo + f.ano).join("|")
    const M = React.useMemo(() => {
        const L = larg || 1200, cel = L < 700, esp = cel ? 112 : entre(L * 0.096, 124, 188), h = esp / 0.79, tw = (TR.L * h) / TR.H, cima = Math.round(cel ? 128 : entre(L * 0.092, 132, 174)), passo = cel ? 62 : entre(L * 0.049, 70, 94), min = L * (cel ? 1.02 : 0.62), px = esp * 0.98, fim = L * (cel ? 0.12 : 0.1)
        const anos = new Map<string, Folha[]>(); folhas.forEach((f) => anos.set(f.ano, [...(anos.get(f.ano) || []), f])); const larguraAno = Math.max(min, (L * 0.84) / Math.max(1, anos.size)); let X = L * (cel ? 0.08 : 0.07); const trechos: { ano: string; x: number; w: number }[] = [], lugar: { f: Folha; X: number; k: number; larg: number }[] = [], cortes: { ano: string; X: number }[] = []; let k = 0
        ;[...anos].sort((a, b) => a[0].localeCompare(b[0])).forEach(([ano, fs], ia, todos) => { const w = Math.max(larguraAno, (fs.length + 1) * passo), lw = largura(ano, px); trechos.push({ ano, x: X, w }); fs.slice().reverse().forEach((f, i) => { const larg = w / fs.length; lugar.push({ f, X: X + (i + 0.5) * larg + (semente(f.id + "x") - 0.5) * Math.min(larg * 0.5, 120), k: k++, larg }) }); const c0 = X + lw / 2 + (cel ? 12 : L * 0.02); if (ano && ia === todos.length - 1 && w > L * 0.9) { let c = X + w + fim - L * 0.5; for (; c > c0 + lw * 1.3; c -= L * 0.94) cortes.push({ ano, X: c }); cortes.push({ ano, X: c0 }) } else if (ano) for (let c = c0; c + lw / 2 < X + w || c === c0; c += L * 0.94) cortes.push({ ano, X: c }); X += w })
        const total = Math.max(L, X + fim); return { cel, esp, h, tw, cima, alt: Math.round(cima + h + (cel ? 138 : cima * 1.08)), passo, px, trechos, lugar, cortes, max: total - L }
    }, [L, chave])
    // quando a busca muda, as folhas que ficam deslizam para o lugar novo e as outras caem
    React.useEffect(() => {
        if (!L) return; const v = V.current, antes = v.pos, so = v.chave === chave, cheio = v.max; v.pos = so && cheio > 0 ? (v.pos / cheio) * M.max : M.max; v.max = M.max; v.vel = 0; v.alvo = null; const salto = v.pos - antes; if (!so) v.desl -= salto; v.chave = chave
        const velhos = new Map(nos.current.filter((n) => !n.sai).map((n) => [n.id, n])), novos: No[] = M.lugar.map(({ f, X, k, larg }) => {
            const h = semente(f.id), h2 = semente(f.id + "r"), h3 = semente(f.id + "s"), baixo = k % 2 === 1, lado = h2 > 0.5 ? 1 : -1, abre = lado * (10 + h * 30), n: No = velhos.get(f.id) || ({ s: 0, vs: 0, a: 0, va: 0, o: 0, X, espera: 0, x: 0, y: 0, dir: 0 } as No), tam = (M.cel ? 92 : entre(L * 0.075, 104, 146)) * (0.86 + h3 * 0.28) * (larg < M.passo * 1.4 ? 0.94 : 1.08)
            if (velhos.has(f.id)) { if (!so) { n.X += salto; if (n.X - v.pos < -160 || n.X - v.pos > L + 160) { n.X = X; n.s = 0; n.o = 0 } } else n.X = X } else n.espera = v.primeira ? 0.25 + entre((X - v.pos) / L, 0, 1) * 1.1 : v.t + h * 0.3
            return Object.assign(n, { id: f.id, tX: X, baixo, fundo: baixo || h3 > 0.36, r: baixo || h3 > 0.36 ? Math.floor(h2 * 7.99) : [3, 4, 7][Math.floor(h2 * 2.99)], rv: h3 > 0.5 ? 1 : -1, comp: (M.cel ? 30 : 38) + h3 * (M.cel ? 22 : baixo ? 22 : 36), ang: baixo ? 90 - abre : -90 + abre, g: baixo ? 90 - lado * (6 + h * 34) : -90 + lado * (24 + h * 42), e: especie(f.tipo), tam, vira: h3 > 0.5 ? 1 : -1, h, sai: false }) })
        if (!so) { const fica = new Set(novos.map((n) => n.id)); nos.current.forEach((n) => { if (!fica.has(n.id)) { if (!n.sai) { n.X += salto; n.tX = n.X } else { n.X += salto; n.tX = n.X } n.sai = true; if (n.X - v.pos > -200 && n.X - v.pos < L + 200) novos.push(n) } }); marcas.current.forEach((m) => { m.X += salto; m.vai = 0 }) } else marcas.current = []
        marcas.current = marcas.current.filter((m) => m.o > 0.02); M.cortes.forEach((c) => { const ja = marcas.current.find((m) => m.ano === c.ano && Math.abs(m.X - c.X) < 3); if (ja) ja.vai = 1; else marcas.current.push({ ...c, o: so ? 1 : 0, vai: 1 }) }); nos.current = novos; V.current.acorda()
    }, [M])
    React.useEffect(() => { V.current.acorda() }, [aceso])
    // ao abrir uma publicação na lista, o tronco anda até a folha dela
    React.useEffect(() => { if (!aceso) return; const n = nos.current.find((q) => q.id === aceso && !q.sai), v = V.current; if (n && (n.tX - v.pos < L * 0.12 || n.tX - v.pos > L * 0.88)) { v.alvo = entre(n.tX - L / 2, 0, M.max); v.acorda() } }, [aceso, M])
    React.useEffect(() => {
        const c = tela.current, x = c?.getContext("2d"), cr = regua.current, xr = cr?.getContext("2d"); if (!c || !x || !cr || !xr || !L) return; const d = Math.min(2, window.devicePixelRatio || 1), H = M.alt + SOBRA; const Wr = cr.offsetWidth || W, mede = (e: HTMLCanvasElement, w: number, h: number) => { w = Math.round(w); h = Math.round(h); if (e.width !== w) e.width = w; if (e.height !== h) e.height = h }; mede(c, L * d, H * d); mede(cr, Wr * d, 62 * d)
        const alvo = RenderTarget.current(), parado = alvo === RenderTarget.canvas || alvo === RenderTarget.export || window.matchMedia("(prefers-reduced-motion: reduce)").matches, v = V.current, talho = (ano: string) => { const k = ano + "|" + Math.round(M.px * d); let g = talhos.current.get(k); if (!g) { g = entalha(ano, M.px * d); talhos.current.set(k, g) } return g }, rato = { x: -999, y: -999, vx: 0 }; if (parado) v.viu = true; let raf = 0, ant = 0, ve = parado, ok = true, dito = ""
        const topo = (X: number) => M.cima + contorno(TR.top, (X + v.desl) / M.tw) * M.h, fundo = (X: number) => M.cima + contorno(TR.bot, (X + v.desl) / M.tw) * M.h
        const ramo = (bx: number, by: number, ang: number, comp: number, r: number, vira: number, o: number) => { const s = comp / 222; x.save(); x.translate(bx, by); x.rotate((ang * Math.PI) / 180 + Math.PI / 2); x.scale(vira * s, s); x.globalAlpha = o; x.drawImage(img.current.r, r * 192, 0, 192, 256, -96, -242, 192, 256); x.restore() }
        const folha = (px: number, py: number, dir: number, w: number, e: number, sx: number, o: number) => { x.save(); x.translate(px, py); x.rotate(dir + Math.PI / 2); x.scale(sx, 1); x.globalAlpha = entre(o, 0, 1); x.drawImage(img.current.f, (e % 4) * 256, Math.floor(e / 4) * 256, 256, 256, -w / 2, -w * 0.955, w, w); x.restore() }
        const pinta = (dt: number) => {
            x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, L, H); const I = img.current; if (!["t", "r", "f"].every((k) => I[k]?.complete && I[k].naturalWidth)) return; const p = v.pos, foco = v.sobre || v.aceso, ja = v.viu, t = v.t
            // brotos: decoram o tronco e ficam presos nele
            const A = p + v.desl, passoB = M.cel ? 128 : 170; for (let i = Math.floor((A - 80) / passoB); i < (A + L + 80) / passoB; i++) { const h = semente("b" + i), h2 = semente("c" + i); if (h < 0.22) continue; const X = i * passoB + h2 * passoB * 0.8 - v.desl, up = h2 > 0.46, lado = h > 0.6 ? 1 : -1, ang = up ? -90 + lado * (14 + h2 * 34) : 90 - lado * (10 + h2 * 30), co = 24 + h * 22, by = up ? topo(X) + 5 : fundo(X) - 5, bx = X - p; ramo(bx, by, ang, co, Math.floor(h * 7.99), lado, 0.9); const r = (ang * Math.PI) / 180, b = parado ? 0 : Math.sin(t * 1.2 + i) * 0.06; folha(bx + Math.cos(r) * co * 0.94, by + Math.sin(r) * co * 0.94, r + b, M.cel ? 26 : 32, 6 + (i & 1), lado, 0.85) }
            const uma = (n: No) => {
                const bx = n.X - p; if (bx < -220 || bx > L + 220) { if (ja && t > n.espera && !n.sai) { n.s = 1; n.o = 1 } return } const eu = n.id === foco, nasceu = ja && (parado || t > n.espera), ts = n.sai ? 0.55 : nasceu ? (eu ? 1.24 : 1) : 0, to = n.sai || !nasceu ? 0 : foco && !eu ? 0.78 : 1
                if (parado) { n.s = ts; n.o = to; n.X = n.tX } else { const h = Math.min(dt, 0.033); n.X += (n.tX - n.X) * (1 - Math.exp(-dt * 5.5)); n.vs += (95 * (ts - n.s) - 12 * n.vs) * h; n.s += n.vs * h; n.o += (to - n.o) * (1 - Math.exp(-dt * (n.sai ? 7 : 5))); const mx = n.x + Math.cos(n.dir) * n.tam * 0.5, my = n.y + Math.sin(n.dir) * n.tam * 0.5, perto = Math.exp(-((rato.x - mx) ** 2 + (rato.y - my) ** 2) / 8000), brisa = Math.sin(t * 1.1 + n.X * 0.006 + n.h) * 0.045 + Math.sin(t * 2.5 + n.h * 6) * 0.02; n.va += (44 * (brisa - n.a) - 4.6 * n.va + perto * rato.vx * 0.045 * (n.baixo ? -1 : 1)) * h; n.a += n.va * h }
                const by = n.baixo ? fundo(n.X) - (n.fundo ? 7 : 16 + n.h * 12) : topo(n.X) + (n.fundo ? 7 : 16 + n.h * 12), co = n.comp * Math.min(1.06, Math.max(0, n.s)), r = (n.ang * Math.PI) / 180 + n.a * 0.18; if (n.s < 0.02) return; ramo(bx, by, n.ang + n.a * 10, co, n.r, n.rv, n.o); n.x = bx + Math.cos(r) * co * 0.95; n.y = by + Math.sin(r) * co * 0.95; n.dir = (n.g * Math.PI) / 180 + n.a; folha(n.x, n.y, n.dir, n.tam * Math.max(0, n.s), n.e, n.vira * (0.9 + 0.1 * Math.cos(t * 0.9 + n.h * 6 + n.a * 6)), n.o)
            }
            const N = nos.current; for (const n of N) if (n.fundo && n.id !== foco) uma(n)
            x.globalAlpha = 1; for (let a = -((((p + v.desl) % M.tw) + M.tw) % M.tw); a < L; a += M.tw) x.drawImage(I.t, a, M.cima, M.tw + 0.6, M.h)
            for (const m of marcas.current) { m.o += (m.vai - m.o) * (parado ? 1 : 1 - Math.exp(-dt * 6)); const bx = m.X - p; if (bx < -400 || bx > L + 400 || m.o < 0.02) continue; const g = talho(m.ano), me = (X: number) => (topo(X) + fundo(X)) / 2, w = g.width / d, h = g.height / d; x.save(); x.translate(bx, me(m.X)); x.rotate(Math.atan2(me(m.X + w * 0.4) - me(m.X - w * 0.4), w * 0.8)); x.globalAlpha = m.o; x.drawImage(g, -w / 2, -h / 2, w, h); x.restore() }
            for (const n of N) if (!n.fundo && n.id !== foco) uma(n); for (const n of N) if (n.id === foco) uma(n); x.globalAlpha = 1; if (N.some((n) => n.sai && n.o < 0.02)) nos.current = N.filter((n) => !(n.sai && n.o < 0.02))
            // régua: cresce no ponto em que você está
            if (M.max > 0) { xr.setTransform(d, 0, 0, d, 0, 0); xr.clearRect(0, 0, Wr, 62); const u = entre(p / M.max, 0, 1), cx = 8 + u * (Wr - 16), n = Math.floor((Wr - 16) / 8), onde = (X: number) => 8 + entre((X - L / 2) / M.max, 0, 1) * (Wr - 16); xr.fillStyle = "#173323"; for (let i = 0; i <= n; i++) { const a = 8 + (i / n) * (Wr - 16), k = Math.exp(-((a - cx) ** 2) / 1500), q = 7 + 21 * k; xr.globalAlpha = 0.4 + 0.6 * k; xr.fillRect(a - 0.6 - k * 0.3, 32 - q, 1.2 + k * 0.6, q) } let ult = -99; for (const g of M.trechos.slice().reverse()) { const a = entre(onde(g.x + g.w / 2), 22, Wr - 22); if (ult > -99 && ult - a < 50) continue; ult = a; const e = g.ano === dito; xr.globalAlpha = 1; xr.fillStyle = e ? "#5E1F22" : "#3F4A33"; numeros(xr, g.ano, a, 56, e ? 26 : 21) } }
        }
        const anda = (dt: number) => {
            const va = v.vel; if (v.pega) { /* a mão manda */ } else if (v.alvo !== null) { const n = v.pos + (v.alvo - v.pos) * (parado ? 1 : 1 - Math.exp(-dt * 4.2)); v.vel = (n - v.pos) / Math.max(dt, 0.001); v.pos = n; if (Math.abs(v.alvo - v.pos) < 0.4) { v.pos = v.alvo; v.alvo = null; v.vel = 0 } } else { v.pos += v.vel * dt; v.vel *= Math.exp(-dt * 2.6); if (Math.abs(v.vel) < 2) v.vel = 0; if (v.pos < 0 || v.pos > M.max) { const b = entre(v.pos, 0, M.max); v.pos += (b - v.pos) * (1 - Math.exp(-dt * 9)); v.vel *= Math.exp(-dt * 12); if (Math.abs(b - v.pos) < 0.3) v.pos = b } }
            const ac = entre(v.vel - va, -900, 900); if (ac && !parado) for (const n of nos.current) n.va += (n.baixo ? -1 : 1) * ac * 0.0016 * (0.7 + n.h * 0.6)
            const meio = v.pos + L / 2, g = M.trechos.find((q) => meio < q.x + q.w) || M.trechos[M.trechos.length - 1], ano = g?.ano || ""; if (ano !== dito || (v.pos < 2) !== lim[0] || (v.pos > M.max - 2) !== lim[1]) { dito = ano; lim = [v.pos < 2, v.pos > M.max - 2]; setVista({ ano, ini: lim[0], fim: lim[1] }) }
        }; let lim = [false, false]
        const laco = (a: number) => { raf = 0; const dt = Math.min(0.05, (a - ant) / 1000 || 0.016); ant = a; if (v.viu) { v.t += dt; if (v.primeira) { v.primeira = false; if (M.max > 0 && !v.aceso) { const f = v.pos; v.pos = Math.max(0, f - L * 0.34); v.alvo = f } } } rato.vx *= Math.exp(-dt * 8); anda(dt); pinta(dt); if (ve && ok) raf = requestAnimationFrame(laco) }
        const pede = () => { if (parado) { anda(0.016); pinta(0.016) } else if (!raf && ve) { ant = performance.now(); raf = requestAnimationFrame(laco) } }; v.acorda = pede
        const carrega = (k: string, u: string) => { const i = img.current[k] || new Image(); i.onload = pede; if (!i.src) i.src = u; img.current[k] = i }; carrega("t", TRONCO); carrega("r", RAMOS); carrega("f", FOLHAS); pede()
        const io = new IntersectionObserver(([e]) => { ve = parado || e.isIntersecting; if (e.intersectionRatio > 0.35) v.viu = true; if (ve) pede() }, { threshold: [0, 0.36] }); io.observe(c)
        // os entalhes dos outros anos ficam prontos aos poucos, para o tronco não engasgar ao andar
        const fila = parado ? [] : [...new Set(M.trechos.map((g) => g.ano))].filter(Boolean).slice(-40), adianta = () => { const a = fila.pop(); if (!ok || !a) return; talho(a); espera = window.setTimeout(adianta, 70) }; let espera = window.setTimeout(adianta, 700)
        // arrastar, rolar de lado e tocar nas folhas
        let x0 = 0, p0 = 0, moveu = false, baixou = false, ux = 0, ut = 0
        const acha = (e: { clientX: number; clientY: number }) => { const r = c.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top; let m: No | null = null, q = 1; for (const n of nos.current) { if (n.sai || n.s < 0.4) continue; const k = Math.hypot(X - n.x - Math.cos(n.dir) * n.tam * 0.52, Y - n.y - Math.sin(n.dir) * n.tam * 0.52) / (n.tam * 0.45); if (k < q) { q = k; m = n } } return { X, Y, m } }
        const mostra = (m: No | null) => { const id = m?.id || ""; c.style.cursor = id ? "pointer" : M.max > 0 ? "grab" : ""; if (id !== v.sobre) { v.sobre = id; setSobre(m ? { id, x: m.x + Math.cos(m.dir) * m.tam * 0.5, y: m.y + Math.sin(m.dir) * m.tam * 0.5, cima: !m.baixo } : null); pede() } }
        const desce = (e: PointerEvent) => { if (e.button) return; baixou = true; moveu = false; x0 = ux = e.clientX; p0 = v.pos; ut = performance.now(); v.alvo = null; v.vel = 0 }
        const mexe = (e: PointerEvent) => { const { X, Y, m } = acha(e); if (rato.x > -900) rato.vx = entre(rato.vx + X - rato.x, -60, 60); rato.x = X; rato.y = Y; if (baixou && M.max > 0) { const dx = e.clientX - x0; if (!moveu && Math.abs(dx) > 6) { moveu = true; v.pega = true; mostra(null); try { c.setPointerCapture(e.pointerId) } catch {} c.style.cursor = "grabbing" } if (moveu) { const q = p0 - dx, b = entre(q, 0, M.max), ag = performance.now(), dt = Math.max(0.004, (ag - ut) / 1000), n = b + (q - b) * 0.32; const vn = -(e.clientX - ux) / dt; v.pos = n; v.vel += (entre(vn, -4200, 4200) - v.vel) * 0.4; ux = e.clientX; ut = ag; pede(); return } } if (e.pointerType !== "touch") mostra(m) }
        const solta = () => { if (moveu && performance.now() - ut > 90) v.vel = 0; if (parado) v.vel = 0; v.pega = false; baixou = false; c.style.cursor = M.max > 0 ? "grab" : ""; pede() }, sai = () => { rato.x = -999; if (!baixou) mostra(null) }, clica = (e: MouseEvent) => { if (moveu) { moveu = false; return } const { m } = acha(e); if (m) v.escolhe(m.id) }
        const roda = (e: WheelEvent) => { if (M.max <= 0 || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); v.alvo = null; const n = entre(v.pos + e.deltaX, 0, M.max); v.vel = entre((n - v.pos) * 14, -1600, 1600) * 0.35; v.pos = n; mostra(null); pede() }
        const toca = (e: TouchEvent) => { if (moveu && e.cancelable) e.preventDefault() }
        const raspa = (e: PointerEvent) => { if (e.type === "pointerdown") { cr.setPointerCapture(e.pointerId) } else if (!cr.hasPointerCapture(e.pointerId)) return; const r = cr.getBoundingClientRect(); v.alvo = entre((e.clientX - r.left - 8) / (r.width - 16), 0, 1) * M.max; pede() }
        c.addEventListener("pointerdown", desce); c.addEventListener("pointermove", mexe); c.addEventListener("pointerup", solta); c.addEventListener("pointercancel", solta); c.addEventListener("pointerleave", sai); c.addEventListener("click", clica); c.addEventListener("wheel", roda, { passive: false }); c.addEventListener("touchmove", toca, { passive: false }); cr.addEventListener("pointerdown", raspa); cr.addEventListener("pointermove", raspa); c.style.cursor = M.max > 0 ? "grab" : ""
        return () => { ok = false; clearTimeout(espera); cancelAnimationFrame(raf); io.disconnect(); v.acorda = () => {}; v.pega = false; c.removeEventListener("pointerdown", desce); c.removeEventListener("pointermove", mexe); c.removeEventListener("pointerup", solta); c.removeEventListener("pointercancel", solta); c.removeEventListener("pointerleave", sai); c.removeEventListener("click", clica); c.removeEventListener("wheel", roda); c.removeEventListener("touchmove", toca); cr.removeEventListener("pointerdown", raspa); cr.removeEventListener("pointermove", raspa) }
    }, [L, M, W])
    const vai = (p: number) => { const v = V.current; v.vel = 0; v.alvo = entre(p, 0, M.max); v.acorda() }, passo = (s: number) => vai((V.current.alvo ?? V.current.pos) + s * L * 0.72)
    const aoAno = (s: number) => { const i = M.trechos.findIndex((g) => g.ano === vista.ano), g = M.trechos[entre(i + s, 0, M.trechos.length - 1)]; if (g) vai(s > 0 && i + s >= M.trechos.length ? M.max : g.x - L * 0.04) }
    const s = sobre && folhas.find((f) => f.id === sobre.id), i = M.trechos.findIndex((g) => g.ano === vista.ano)
    return (
        <>
            <div ref={caixa} className="ac-ga" style={{ height: M.alt || 400 }}>
                <canvas ref={tela} aria-hidden style={{ width: "100%", height: M.alt + SOBRA, display: "block" }} />
                {s && sobre && <p className="ac-eti" aria-hidden style={{ left: entre(sobre.x - 160, 16, L - 336), top: sobre.cima ? sobre.y + 64 : undefined, bottom: sobre.cima ? undefined : M.alt - sobre.y + 64 }}><strong>{s.titulo}</strong><span>{s.linha}</span></p>}
            </div>
            <div className="ac-rg" style={{ display: M.max > 0 ? undefined : "none" }}>
                <button type="button" aria-label="Anos anteriores" disabled={vista.ini} onClick={() => passo(-1)}><Traco d="M15 5l-7 7 7 7" /></button>
                <div role="slider" tabIndex={0} aria-label="Ano em exibição no tronco" aria-valuemin={1} aria-valuemax={Math.max(1, M.trechos.length)} aria-valuenow={i + 1} aria-valuetext={vista.ano} onKeyDown={(e) => { const a: Record<string, () => void> = { ArrowLeft: () => aoAno(-1), ArrowDown: () => aoAno(-1), ArrowRight: () => aoAno(1), ArrowUp: () => aoAno(1), Home: () => vai(0), End: () => vai(M.max) }; if (a[e.key]) { e.preventDefault(); e.stopPropagation(); a[e.key]() } }}><canvas ref={regua} aria-hidden /></div>
                <button type="button" aria-label="Anos seguintes" disabled={vista.fim} onClick={() => passo(1)}><Traco d="M9 5l7 7-7 7" /></button>
            </div>
        </>
    )
}

// ---------- ordenar ----------
const ORDENS = [{ v: "novas", t: "Mais novas" }, { v: "antigas", t: "Mais antigas" }, { v: "titulo", t: "Título, de A a Z" }]
function Ordenar({ v, muda }: { v: string; muda: (v: string) => void }) {
    const [abre, setAbre] = React.useState(false), [k, setK] = React.useState(0), raiz = React.useRef<HTMLDivElement>(null), bot = React.useRef<HTMLButtonElement>(null), lis = React.useRef<HTMLUListElement>(null), id = React.useId(), atual = Math.max(0, ORDENS.findIndex((o) => o.v === v))
    React.useLayoutEffect(() => { if (!abre) return; setK(atual); lis.current?.focus({ preventScroll: true }); const f = (e: PointerEvent) => { if (!raiz.current?.contains(e.target as Node)) setAbre(false) }; document.addEventListener("pointerdown", f); return () => document.removeEventListener("pointerdown", f) }, [abre])
    const fecha = (i?: number) => { if (i !== undefined) muda(ORDENS[i].v); setAbre(false); bot.current?.focus({ preventScroll: true }) }
    const tecla = (e: React.KeyboardEvent) => { e.stopPropagation(); if (e.key === "Tab") return setAbre(false); const a: Record<string, () => void> = { ArrowDown: () => setK(Math.min(ORDENS.length - 1, k + 1)), ArrowUp: () => setK(Math.max(0, k - 1)), Home: () => setK(0), End: () => setK(ORDENS.length - 1), Enter: () => fecha(k), " ": () => fecha(k), Escape: () => fecha() }; if (a[e.key]) { e.preventDefault(); a[e.key]() } }
    return (
        <div ref={raiz} className="ac-or">
            <button ref={bot} type="button" className="ac-ic" aria-haspopup="listbox" aria-expanded={abre} aria-label={`Ordenar por: ${ORDENS[atual].t}`} title="Ordenar por" onClick={() => setAbre((a) => !a)} onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); setAbre(true) } }}><Traco d="M8 4.5v15M8 19.5l-3.6-3.7M8 19.5l3.6-3.7M16 19.5v-15M16 4.5l-3.6 3.7M16 4.5l3.6 3.7" /><span>Ordenar</span></button>
            {abre && <ul ref={lis} role="listbox" tabIndex={-1} aria-label="Ordenar por" aria-activedescendant={id + k} onKeyDown={tecla}>{ORDENS.map((o, i) => <li key={o.v} id={id + i} role="option" aria-selected={o.v === v} className={i === k ? "aqui" : ""} onPointerMove={() => setK(i)} onClick={() => fecha(i)}>{o.t}</li>)}</ul>}
        </div>
    )
}

// ---------- filtro ----------
interface Sel { tipos: string[]; anos: string[]; temas: string[] }
interface Conta { v: string; t: string; n: number; forte?: boolean }
/** O filtro é uma folha de herbário: cada tipo de publicação é uma folha prensada, e ao lado fica o índice remissivo. */
function Filtro({ sel, muda, tipos, anos, indice, n, fecha }: { sel: Sel; muda: (s: Sel) => void; tipos: Conta[]; anos: Conta[]; indice: Conta[]; n: number; fecha: () => void }) {
    const cx = React.useRef<HTMLDivElement>(null), [q, setQ] = React.useState(""), troca = (g: keyof Sel, v: string) => muda({ ...sel, [g]: sel[g].includes(v) ? sel[g].filter((x) => x !== v) : [...sel[g], v] }), tem = sel.tipos.length + sel.anos.length + sel.temas.length
    React.useEffect(() => {
        const volta = document.activeElement as HTMLElement | null, h = document.documentElement, o = h.style.overflow, b = document.body.style.paddingRight, barra = window.innerWidth - h.clientWidth; h.style.overflow = "hidden"; if (barra > 0) document.body.style.paddingRight = barra + "px"; cx.current?.querySelector<HTMLElement>(".af-fo")?.focus({ preventScroll: true })
        const f = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fecha(); return } if (e.key !== "Tab") return; const a = Array.from(cx.current!.querySelectorAll<HTMLElement>("button:not(:disabled),input")).filter((x) => x.offsetParent), i = a.indexOf(document.activeElement as HTMLElement); if (e.shiftKey && i <= 0) { e.preventDefault(); a[a.length - 1].focus() } else if (!e.shiftKey && i === a.length - 1) { e.preventDefault(); a[0].focus() } }
        document.addEventListener("keydown", f, true); return () => { document.removeEventListener("keydown", f, true); h.style.overflow = o; document.body.style.paddingRight = b; volta?.focus?.({ preventScroll: true }) }
    }, [])
    const grupos = React.useMemo(() => { const m = new Map<string, Conta[]>(), b = limpa(q); indice.filter((e) => !b || limpa(e.t).includes(b)).forEach((e) => { const l = brota(e.t) ? "" : limpa(e.t)[0].toUpperCase(); m.set(l, [...(m.get(l) || []), e]) }); return [...m] }, [indice, q])
    const op = (g: keyof Sel, o: Conta) => ({ "aria-pressed": sel[g].includes(o.v), disabled: !o.n && !sel[g].includes(o.v), onClick: () => troca(g, o.v) })
    return createPortal(
        <div ref={cx} className="lada-af" onPointerDown={(e) => { if (e.target === e.currentTarget) fecha() }}>
            <style>{ESTILO_F}</style>
            <div className="af-fo" role="dialog" aria-modal="true" aria-labelledby="af-t" tabIndex={-1}>
                <div className="af-ca"><h2 id="af-t">Filtrar</h2><button type="button" onClick={fecha}>Fechar</button></div>
                <div className="af-co">
                    <div className="af-es">
                        <section aria-label="Tipo de publicação"><h3>Tipo</h3><div className={"af-ti" + (sel.tipos.length ? " tem" : "")}>{tipos.map((o, i) => <button key={o.v} type="button" {...op("tipos", o)} style={{ ["--i" as any]: i, ["--r" as any]: [-9, 7, 5, -6][i % 4] + "deg" }}><span className="af-pl"><Folhinha tipo={o.v} /></span><span className="af-no">{o.t}</span><small>{o.n}</small></button>)}</div></section>
                        <section aria-label="Ano"><h3>Ano</h3><div className="af-an">{anos.map((o) => <button key={o.v} type="button" {...op("anos", o)} aria-label={`${o.t}, ${o.n}`}>{o.t}</button>)}</div></section>
                    </div>
                    <section className="af-id" aria-label="Índice remissivo"><div><h3>Índice remissivo</h3><input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Achar no índice" placeholder="Achar no índice" autoComplete="off" spellCheck={false} /></div>
                        <div className="af-in" tabIndex={-1}><div className="af-cl">{grupos.map(([l, es]) => <div key={l || "-"}>{l && <span aria-hidden>{l}</span>}<ul>{es.map((e) => <li key={e.v}><button type="button" className={e.forte ? "forte" : ""} {...op("temas", e)}><span>{e.t}</span><small>{e.n}</small></button></li>)}</ul></div>)}{!grupos.length && <p>Nada no índice com “{q}”.</p>}</div></div>
                    </section>
                </div>
                <div className="af-pe">{tem > 0 ? <button type="button" onClick={() => muda({ tipos: [], anos: [], temas: [] })}>Limpar filtros</button> : <span />}<button type="button" className="af-bt" disabled={!n} onClick={fecha}><span aria-live="polite">{n ? `Ver ${n === 1 ? "1 publicação" : n + " publicações"}` : "Nenhuma com esses filtros"}</span></button></div>
            </div>
        </div>,
        document.body
    )
}

/**
 * Acervo
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Acervo({ titulo = "Pesquise o que a Liga publica.", fonte = "cms", items = [], chamadaBotao = "", chamadaLink = "", porVez = 8, style }: Props) {
    const raiz = React.useRef<HTMLDivElement>(null), campo = React.useRef<HTMLInputElement>(null), [W, setW] = React.useState(1300), amplo = W >= 900
    const [cms, setCms] = React.useState<Item[] | null>(null), [espera, setEspera] = React.useState(fonte === "cms")
    const [q, setQ] = React.useState(""), [sel, setSel] = React.useState<Sel>({ tipos: [], anos: [], temas: [] }), [ordem, setOrdem] = React.useState("novas"), [ate, setAte] = React.useState(porVez), [filtro, setFiltro] = React.useState(false)
    const [aberta, setAberta] = React.useState<string | null>(null), [sobre, setSobre] = React.useState(""), [aviso, setAviso] = React.useState("")
    React.useLayoutEffect(() => { const e = raiz.current; if (!e) return; const m = () => setW(e.offsetWidth || 1300); m(); const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect() }, [])
    // recebe as publicações da coleção do CMS; se não vier nada, usa as do painel
    React.useEffect(() => { if (fonte !== "cms") { setCms(null); setEspera(false); return } const w = window as any, r = (w.__ladaAcervo = w.__ladaAcervo || { itens: new Map(), avisa: new Set() }); const f = () => { if (r.itens.size) { const ja = new Set<string>(); setCms(([...r.itens.values()] as Item[]).filter((i) => !i.slug || (!ja.has(i.slug) && !!ja.add(i.slug)))); setEspera(false) } else setCms(null) }; f(); r.avisa.add(f); const t = window.setTimeout(() => setEspera(false), RenderTarget.current() === RenderTarget.canvas ? 0 : 1600); return () => { clearTimeout(t); r.avisa.delete(f) } }, [fonte])
    const pubs = React.useMemo(() => { const u = new Map<string, number>(); return (cms || (espera ? [] : items)).map((i) => { const b = rotulo(i.slug || "") || rotulo(i.title) || "publicacao", n = u.get(b) || 0; u.set(b, n + 1); return { ...i, id: n ? `${b}-${n + 1}` : b, temas: entradas(i), palha: palheiro(i) } }) }, [cms, items, espera]), acha = (id: string) => pubs.find((p) => p.id === id)
    const termos = React.useMemo(() => limpa(q).split(/\s+/).filter(Boolean), [q])
    type Pub = (typeof pubs)[0]
    const passa = (p: Pub, fora = "") => (fora === "tipos" || !sel.tipos.length || sel.tipos.includes(p.kind)) && (fora === "anos" || !sel.anos.length || sel.anos.includes(p.year)) && (fora === "temas" || !sel.temas.length || p.temas.some((t) => sel.temas.includes(t.k))) && termos.every((t) => p.palha.includes(t))
    const achados = pubs.filter((p) => passa(p)).sort((a, b) => { const z = (s: string) => s.replace(/^\W+/, ""); if (ordem === "titulo") return z(a.title).localeCompare(z(b.title), "pt"); return (ordem === "novas" ? (b.year || "").localeCompare(a.year || "") : (a.year || "").localeCompare(b.year || "")) || Number(!!b.current) - Number(!!a.current) })
    const nFiltros = sel.tipos.length + sel.anos.length + sel.temas.length, filtrado = nFiltros > 0 || termos.length > 0, vistos = achados.slice(0, ate)
    const folhas = React.useMemo(() => pubs.filter((p) => passa(p)).map((i) => ({ id: i.id, titulo: i.title, linha: [i.kind, i.year].filter(Boolean).join(", "), tipo: i.kind, ano: i.year || "" })), [pubs, q, sel])
    // opções do filtro, cada uma com quantas publicações traria
    const opcoes = React.useMemo(() => {
        const conta = (g: string, f: (p: Pub) => string[]) => { const m = new Map<string, number>(); pubs.forEach((p) => { const c = passa(p, g) ? 1 : 0; f(p).forEach((v) => m.set(v, (m.get(v) || 0) + c)) }); return m }
        const t = conta("tipos", (p) => [p.kind]), a = conta("anos", (p) => (p.year ? [p.year] : [])), i = conta("temas", (p) => p.temas.map((x) => x.k)), nome = new Map<string, { v: string; tema: boolean }>(); pubs.forEach((p) => p.temas.forEach((x) => { const o = nome.get(x.k); if (!o || (x.tema && !o.tema)) nome.set(x.k, x) })); const pos = (k: string) => (TIPOS.indexOf(k) + 9) % 9
        return { tipos: [...t].sort((x, y) => pos(x[0]) - pos(y[0])).map(([v, n]) => ({ v, n, t: PLURAL[v] || v })), anos: [...a].sort((x, y) => y[0].localeCompare(x[0])).map(([v, n]) => ({ v, n, t: v })), indice: [...i].map(([v, n]) => ({ v, n, t: nome.get(v)!.v, forte: nome.get(v)!.tema })).sort((x, y) => porNome(x.t, y.t)) }
    }, [pubs, q, sel])
    const marcados = [...sel.tipos.map((v) => ({ g: "tipos" as const, v, t: PLURAL[v] || v })), ...sel.anos.map((v) => ({ g: "anos" as const, v, t: v })), ...sel.temas.map((v) => ({ g: "temas" as const, v, t: opcoes.indice.find((o) => o.v === v)?.t || v }))]
    const quis = React.useMemo(() => { if (achados.length || !termos.length) return ""; const voc = [...new Set(pubs.map((p) => p.palha).join(" ").split(/[^a-z0-9]+/).filter((w) => w.length > 3))]; let mudou = false; const r = termos.map((t) => { if (pubs.some((p) => p.palha.includes(t))) return t; let m = "", d = t.length < 5 ? 2 : 3; voc.forEach((w) => { const k = distancia(t, w); if (k < d) { d = k; m = w } }); if (m) mudou = true; return m || t }); return mudou && pubs.some((p) => r.every((t) => p.palha.includes(t))) ? r.join(" ") : "" }, [q, pubs, achados.length])
    React.useEffect(() => { setAte(porVez); setAberta(null) }, [q, sel, porVez])
    const tAviso = React.useRef(0), copiar = async (k: string, txt: string, html = txt) => { setAviso((await copia(txt, html)) ? k : k + "!"); clearTimeout(tAviso.current); tAviso.current = window.setTimeout(() => setAviso(""), 2600) }
    const suave = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior
    const mostra = (id: string) => { setAte((n) => Math.max(n, achados.findIndex((i) => i.id === id) + 1)); setAberta(id); const r = raiz.current; r?.classList.add("ja"); setTimeout(() => r?.classList.remove("ja"), 260); setTimeout(() => { const b = raiz.current?.querySelector<HTMLElement>(`[data-id="${id}"]`); if (!b) return; window.scrollTo({ top: window.scrollY + b.getBoundingClientRect().top - Math.min(190, window.innerHeight * 0.24), behavior: suave() }); b.focus({ preventScroll: true }) }, 60) }
    // endereço de uma publicação: ?publicacao=titulo-do-artigo
    const chegou = React.useRef(false); React.useEffect(() => { if (chegou.current || !pubs.length) return; let id: string | null = null; try { id = new URLSearchParams(window.location.search).get("publicacao") } catch {} chegou.current = true; if (id && acha(id)) setTimeout(() => mostra(id!), 500) }, [pubs])
    const endereco = (id: string) => { const u = new URL(window.location.href); u.search = `?publicacao=${id}`; u.hash = ""; return u.toString() }
    React.useEffect(() => { const f = (e: KeyboardEvent) => { const a = document.activeElement as HTMLElement | null, b = raiz.current?.getBoundingClientRect(); if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || !b || b.bottom < 0 || b.top > window.innerHeight || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || a?.isContentEditable || document.querySelector('[aria-modal="true"]')) return; e.preventDefault(); campo.current?.focus({ preventScroll: true }); const r = campo.current?.getBoundingClientRect(); if (r && (r.top < 90 || r.bottom > window.innerHeight)) window.scrollTo({ top: window.scrollY + r.top - 170, behavior: suave() }) }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f) }, [])
    const limpar = () => { setQ(""); setSel({ tipos: [], anos: [], temas: [] }) }
    const anda = (e: React.KeyboardEvent) => { const bs = Array.from(raiz.current?.querySelectorAll<HTMLElement>(".ac-li") || []), k = bs.indexOf(document.activeElement as HTMLElement), c = document.activeElement === campo.current; if (e.key === "ArrowDown" && bs.length && (k >= 0 || c)) { e.preventDefault(); bs[Math.min(bs.length - 1, k + 1)].focus() } else if (e.key === "ArrowUp" && k >= 0) { e.preventDefault(); k ? bs[k - 1].focus() : campo.current?.focus() } else if (e.key === "Escape" && (k >= 0 || c)) { e.preventDefault(); if (k >= 0 && aberta) setAberta(null); else if (q) setQ("") } }
    const vai = (e: React.MouseEvent) => { if (chamadaLink[0] !== "#") return; const a = document.getElementById(chamadaLink.slice(1)); if (a) { e.preventDefault(); a.scrollIntoView({ behavior: suave() }) } }
    const ficha = (it: Pub) => { const href = it.file || it.link, c = citar(it), ler = (k: string, a: string, b: string, erro: string) => (aviso === k + it.id ? b : aviso === k + it.id + "!" ? erro : a); return (
        <div className="ac-fi"><Folhinha tipo={it.kind} /><div>
            {it.abstract && <p>{it.abstract}</p>}
            {it.temas.length > 0 && <p className="ac-as">{it.temas.map((t, i) => <React.Fragment key={t.k}>{i > 0 && ", "}<button type="button" onClick={() => { setQ(""); setSel({ tipos: [], anos: [], temas: [t.k] }) }}>{t.v}</button></React.Fragment>)}</p>}
            <div className="ac-ac">{href ? <a className="ac-bt" href={href} target="_blank" rel="noopener noreferrer">Ler publicação</a> : <span>PDF em breve</span>}<button type="button" title={c.txt} onClick={() => copiar("c" + it.id, c.txt, c.html)}>{ler("c", "Copiar referência", "Referência copiada", "Não foi possível copiar")}</button><button type="button" onClick={() => copiar("l" + it.id, endereco(it.id))}>{ler("l", "Copiar link", "Link copiado", "Não foi possível copiar")}</button></div>
        </div></div>
    ) }
    return (
        <div ref={raiz} className={"lada-ac " + (amplo ? "amplo" : W >= 600 ? "estreito medio" : "estreito")} onKeyDown={anda} style={{ width: "100%", color: "#173323", ["--w" as any]: W + "px", ...style }}>
            <style>{ESTILO}</style>
            <h2>{titulo}</h2>
            <div className="ac-bu">
                <form role="search" onSubmit={(e) => { e.preventDefault(); if (achados[0]) mostra(achados[0].id) }}><label><span className="ac-vh">Buscar nas publicações da LADA</span><input ref={campo} type="search" enterKeyHint="search" autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} placeholder={amplo ? "Título, autor ou tema" : "Buscar"} /></label>{q && <button type="button" className="ac-ic" aria-label="Apagar a busca" onClick={() => { setQ(""); campo.current?.focus() }}><Traco d="M6 6l12 12M18 6L6 18" /></button>}</form>
                <button type="button" className="ac-ic" aria-haspopup="dialog" aria-label={nFiltros ? `Filtrar, ${nFiltros} em uso` : "Filtrar"} title="Filtrar" onClick={() => setFiltro(true)}><Traco d="M3.5 7h9M17.5 7h3M3.5 17h3M11.5 17h9M15 4.4v5.2M9 14.4v5.2" /><span>Filtrar</span>{nFiltros > 0 && <i aria-hidden>{nFiltros}</i>}</button>
                <Ordenar v={ordem} muda={setOrdem} />
            </div>
            <div className={"ac-fr" + (filtrado ? " tem" : "")}><p aria-live="polite">{filtrado && !espera ? (!achados.length ? "Nada encontrado" : achados.length === 1 ? "1 publicação" : `${achados.length} publicações`) : ""}</p>{marcados.map((m) => <button key={m.g + m.v} type="button" className="ac-ma" aria-label={`Tirar ${m.t}`} onClick={() => setSel((s) => ({ ...s, [m.g]: s[m.g].filter((x) => x !== m.v) }))}>{m.t}<Traco d="M7 7l10 10M17 7L7 17" /></button>)}{marcados.length > 1 && <button type="button" className="ac-lt" onClick={limpar}>Limpar</button>}</div>
            <Tronco folhas={folhas} aceso={sobre || aberta || ""} escolhe={mostra} W={W} />
            <ol className="ac-ls" aria-label="Publicações">
                {vistos.map((it, k) => { const novo = ordem === "titulo" || !k || vistos[k - 1].year !== it.year, ab = aberta === it.id, tr = termos.length > 0 && !ab ? trecho(it, termos) : ""; return (
                    <li key={it.id} className={(ab ? "aberta" : "") + (novo ? " novo" : "")} onPointerEnter={(e) => e.pointerType !== "touch" && setSobre(it.id)} onPointerLeave={() => setSobre((s) => (s === it.id ? "" : s))}>
                        <h3><button type="button" className="ac-li" data-id={it.id} aria-expanded={ab} onClick={() => setAberta(ab ? null : it.id)}>
                            <span className="ac-an">{novo ? it.year : ""}</span>
                            <span className="ac-tx"><span className="ac-no"><Marca t={it.title} termos={termos} /></span><span className="ac-qu"><Marca t={it.authors} termos={termos} /></span>{tr && <span className="ac-tc"><Marca t={tr} termos={termos} /></span>}</span>
                            <span className="ac-ti"><Marca t={it.kind} termos={termos} /></span>
                        </button></h3>
                        <div className="ac-do" ref={(e) => { e?.toggleAttribute("inert", !ab) }}><div>{ficha(it)}</div></div>
                    </li>
                ) })}
                {espera && !cms && [0, 1, 2].map((i) => <li key={i} className="ac-vem" aria-hidden><span /><span /></li>)}
            </ol>
            {!achados.length && !espera && <div className="ac-va"><h3>{pubs.length ? (q.trim() ? `Nada encontrado para “${q.trim()}”.` : "Nenhuma publicação com esses filtros.") : "As publicações da Liga vão nascer aqui."}</h3>{pubs.length > 0 && <p>{quis ? <>Você quis dizer <button type="button" onClick={() => setQ(quis)}>{quis}</button>?</> : <button type="button" onClick={limpar}>Ver todas as publicações</button>}</p>}</div>}
            {(achados.length > ate || (chamadaBotao && !filtrado)) && <div className="ac-fim">{achados.length > ate && <button type="button" onClick={() => setAte((n) => n + porVez)}>Mostrar mais {Math.min(porVez, achados.length - ate)}</button>}{chamadaBotao && <a href={chamadaLink || "#"} onClick={vai}>{chamadaBotao}</a>}</div>}
            {filtro && <Filtro sel={sel} muda={setSel} tipos={opcoes.tipos} anos={opcoes.anos} indice={opcoes.indice} n={achados.length} fecha={() => setFiltro(false)} />}
        </div>
    )
}
Acervo.displayName = "Acervo"

const ESTILO = `
.lada-ac *{font-variant-numeric:lining-nums!important}.lada-ac,.lada-ac *{box-sizing:border-box}.lada-ac h2,.lada-ac h3,.lada-ac p,.lada-ac ol,.lada-ac ul{margin:0;padding:0;list-style:none}.lada-ac button,.lada-ac input{font:inherit;color:inherit;border-radius:0;letter-spacing:inherit}.lada-ac button{cursor:pointer;background:none;border:0;padding:0;text-align:inherit}.lada-ac svg{display:block;flex:none}
.lada-ac :focus-visible{outline:2px solid #6E5126;outline-offset:4px}.ac-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.lada-ac mark{color:inherit;background:linear-gradient(rgba(110,81,38,.3),rgba(110,81,38,.3)) 0 90%/100% .34em no-repeat}
.lada-ac h2{font:500 clamp(46px,calc(var(--w)*.074),104px)/.96 ${SERIF};letter-spacing:-.028em;text-wrap:balance}
.ac-bu{display:flex;align-items:center;gap:clamp(6px,calc(var(--w)*.02),30px);margin-top:clamp(28px,calc(var(--w)*.04),54px);border-bottom:2px solid #173323;position:relative;z-index:4;transition:border-color .4s}.ac-bu:focus-within{border-color:#6E5126}.ac-bu form{flex:1;min-width:0;display:flex;align-items:center}.ac-bu label{flex:1;min-width:0;cursor:text}
.lada-ac .ac-bu input{width:100%;border:0;outline:none;background:transparent;padding:.08em 0 .24em;font:500 clamp(30px,calc(var(--w)*.04),54px)/1.1 ${SERIF};letter-spacing:-.02em;caret-color:#5E1F22;appearance:none;-webkit-appearance:none}.ac-bu input::placeholder{color:rgba(23,51,35,.62);opacity:1}.ac-bu input::-webkit-search-cancel-button{display:none}
.lada-ac .ac-ic{position:relative;display:flex;align-items:center;gap:10px;min-width:48px;height:48px;justify-content:center;font:500 18px ${SANS};transition:color .25s}.ac-ic:hover,.ac-ic[aria-expanded=true]{color:#5E1F22}.ac-ic i{display:grid;place-items:center;min-width:24px;height:24px;background:#5E1F22;color:#F4EFE3;font:500 15px/1 ${SANS};padding:0 6px}.estreito .ac-ic{width:44px;min-width:44px}.estreito .ac-ic span{display:none}.estreito .ac-ic i{position:absolute;right:-4px;top:-2px;min-width:20px;height:20px;font-size:14px}
.medio .ac-ic{width:auto}.estreito.medio .ac-ic span{display:inline}.estreito.medio .ac-ic i{position:static}.ac-or{position:relative}.ac-or ul{position:absolute;right:0;top:calc(100% + 12px);background:#173323;color:#F1EEDF;padding:10px 0!important;outline:none;animation:ac-desce .28s cubic-bezier(.2,.8,.2,1)}@keyframes ac-desce{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0)}}.ac-or li{padding:10px 26px;font:500 23px/1.25 ${SERIF};cursor:pointer;white-space:nowrap}.ac-or li.aqui{background:#2F5340}.ac-or li[aria-selected=true]{color:#E3C78F}
.ac-fr{display:flex;flex-wrap:wrap;align-items:center;gap:10px 22px;min-height:0;font:400 18px/1.4 ${SANS};position:relative;z-index:3}.ac-fr.tem{padding-top:18px}.lada-ac .ac-ma{display:flex;align-items:center;gap:6px;font-weight:500;padding:6px 0;border-bottom:1.5px solid #5E1F22;color:#5E1F22}.ac-ma svg{width:17px;height:17px}.ac-ma:hover{border-color:transparent}.ac-lt,.ac-fim button,.ac-fim a,.ac-va p button,.ac-ac>button{font-weight:500!important;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.3em;transition:text-underline-offset .25s}.ac-lt:hover,.ac-fim button:hover,.ac-fim a:hover,.ac-va p button:hover,.ac-ac>button:hover{text-underline-offset:.14em}
.ac-ga{position:relative;margin-top:clamp(8px,calc(var(--w)*.012),16px)}.ac-ga canvas{-webkit-mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent);mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent);position:absolute;left:0;top:0;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.ac-eti{position:absolute;width:320px;text-align:center;pointer-events:none;display:grid;justify-items:center;z-index:2;animation:ac-surge .25s}@keyframes ac-surge{from{opacity:0}}.ac-eti strong,.ac-eti span{background:#173323;color:#F1EEDF}.ac-eti strong{font:600 22px/1.2 ${SERIF};text-wrap:balance;padding:10px 18px 4px}.ac-eti span{font:400 16px/1.3 ${SANS};padding:2px 18px 10px}
.ac-rg{display:flex;align-items:flex-start;gap:clamp(8px,calc(var(--w)*.02),28px);margin-top:26px}.ac-rg>div{flex:1;min-width:0;height:62px;cursor:pointer}.ac-rg canvas{display:block;width:100%;height:62px;touch-action:none}.lada-ac .ac-rg button{width:48px;height:48px;display:grid;place-items:center;margin-top:-6px;transition:opacity .3s,transform .3s}.lada-ac .ac-rg button:disabled{opacity:.28;cursor:default}.ac-rg button:first-child:not(:disabled):hover{transform:translateX(-5px)}.ac-rg button:last-child:not(:disabled):hover{transform:translateX(5px)}
.lada-ac .ac-ls{margin-top:clamp(36px,calc(var(--w)*.045),64px)}.ac-ls>li{transition:opacity .35s}.ac-ls>li.novo{border-top:1px solid rgba(23,51,35,.3)}@media(hover:hover){.ac-ls:has(>li:hover)>li:not(:hover):not(.aberta){opacity:.45}}
.lada-ac .ac-li{display:grid;grid-template-columns:170px minmax(0,1fr) auto;align-items:baseline;gap:0 32px;width:100%;padding:20px 0;font:400 17px/1.4 ${SANS}}.ac-an{font:500 36px/1 ${SERIF};letter-spacing:-.02em;color:#5F4520}.ac-tx{display:grid;gap:3px;min-width:0}.ac-no{font:600 clamp(24px,calc(var(--w)*.0232),31px)/1.12 ${SERIF};letter-spacing:-.012em;overflow-wrap:anywhere;text-wrap:pretty}.ac-qu,.ac-ti{font:400 17px/1.4 ${SANS}}.ac-tc{font:500 20px/1.35 ${SERIF};max-width:640px}
.ac-do{display:grid;grid-template-rows:0fr;transition:grid-template-rows .6s cubic-bezier(.2,.8,.2,1)}.ja .ac-do{transition:none}.ac-do>div{overflow:hidden;min-height:0;opacity:0;transition:opacity .4s}.aberta .ac-do{grid-template-rows:1fr}.aberta .ac-do>div{opacity:1}
.ac-fo{flex:none;display:block;width:140px;height:140px;background-size:400% 200%}.ac-fi{display:grid;grid-template-columns:170px minmax(0,1fr);gap:0 32px;padding:10px 0 44px}.ac-fi>.ac-fo{margin:0 0 0 -8px;width:132px;height:132px;transform:rotate(-40deg) scale(.4);transition:transform .8s cubic-bezier(.2,1.3,.3,1)}.aberta .ac-fi>.ac-fo{transform:rotate(-14deg)}.ac-fi p{font:500 clamp(21px,calc(var(--w)*.0185),24px)/1.42 ${SERIF};max-width:640px;text-wrap:pretty}.ac-fi .ac-as{font:400 17px/1.5 ${SANS};margin-top:12px!important}.ac-as button{text-decoration:underline;text-decoration-color:rgba(23,51,35,.4);text-underline-offset:.25em}.ac-as button:hover{text-decoration-color:currentColor}
.ac-ac{display:flex;flex-wrap:wrap;align-items:center;gap:12px 30px;margin-top:24px;font:400 17px ${SANS}}.lada-ac .ac-ac>button{padding:10px 0}.lada-ac .ac-bt{display:inline-block;background:#173323;color:#F4EFE3;font:500 18px/1.2 ${SANS};padding:17px 30px;border-radius:0 22px 0 22px;text-decoration:none;transition:border-radius .5s cubic-bezier(.2,.8,.2,1),background .3s}.lada-ac .ac-bt:hover{border-radius:22px 0 22px 0;background:#2C4934}
.ac-fim{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 40px;margin-top:18px;padding-top:22px;border-top:1px solid rgba(23,51,35,.3);font:500 19px ${SANS}}.ac-fim a{color:inherit;margin-left:auto}.lada-ac .ac-fim button,.ac-fim a{padding:8px 0}.estreito .ac-fim a{margin-left:0}
.ac-va{padding:14px 0 10px;display:grid;gap:12px}.ac-va h3{font:600 clamp(30px,calc(var(--w)*.034),44px)/1.1 ${SERIF};letter-spacing:-.015em;overflow-wrap:anywhere}.ac-va p{font:400 19px/1.5 ${SANS}}
.ac-vem{display:flex;flex-direction:column;gap:14px;padding:30px 0 30px 202px;animation:ac-pulsa 1.4s ease-in-out infinite alternate}.estreito .ac-vem{padding-left:0}.ac-vem span{height:26px;width:52%;background:rgba(23,51,35,.16)}.ac-vem span+span{height:14px;width:26%}@keyframes ac-pulsa{to{opacity:.45}}
.estreito .ac-li{grid-template-columns:minmax(0,1fr);gap:8px;padding:16px 0}.estreito .ac-an{font-size:34px;padding:4px 0}.estreito .ac-an:empty{display:none}.estreito .ac-ti{margin-top:-6px}.estreito .ac-fi{grid-template-columns:minmax(0,1fr);padding-top:0}.estreito .ac-fi>.ac-fo{display:none}
@media(prefers-reduced-motion:reduce){.lada-ac *{animation:none!important;transition:none!important}}
`
const ESTILO_F = `
.lada-af *{font-variant-numeric:lining-nums!important}.lada-af,.lada-af *{box-sizing:border-box}.lada-af{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(8,20,13,.74);color:#173323;font:400 17px/1.4 ${SANS};animation:af-ve .35s}@keyframes af-ve{from{opacity:0}}@keyframes af-fi{from{opacity:0;transform:translateY(70px) rotate(-2.5deg) scale(.97)}}
.lada-af h2,.lada-af h3,.lada-af p,.lada-af ul{margin:0;padding:0;list-style:none}.lada-af button,.lada-af input{font:inherit;color:inherit;border-radius:0}.lada-af button{background:none;border:0;padding:0;cursor:pointer;text-align:left}.lada-af :focus-visible{outline:2px solid #6E5126;outline-offset:3px}
.af-fo{position:relative;width:min(1220px,94vw);min-height:min(600px,92vh);max-height:min(790px,92vh);max-height:min(790px,92svh);display:flex;flex-direction:column;padding:46px 64px 34px;outline:none!important;isolation:isolate;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35)) drop-shadow(0 36px 60px rgba(0,0,0,.5));animation:af-fi .8s cubic-bezier(.2,1.2,.3,1)}.af-fo:before{content:"";position:absolute;inset:0;z-index:-1;background:url("${PAPEL}") 0 0/100% 100%}
.af-ca{display:flex;justify-content:space-between;align-items:flex-start}.af-ca h2{font:600 clamp(40px,4.4vw,60px)/1 ${SERIF};letter-spacing:-.015em}.lada-af .af-ca button,.lada-af .af-pe>button:first-child:not(.af-bt){font-size:17px;text-decoration:underline;text-underline-offset:5px;padding:12px 0}
.af-co{flex:1 1 auto;min-height:0;display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,460px) minmax(0,1fr);gap:clamp(40px,5vw,84px);padding-top:26px}.lada-af h3{font:600 28px/1.1 ${SERIF};letter-spacing:-.01em}.af-es{display:grid;grid-template-columns:minmax(0,1fr);gap:30px;align-content:start;overflow:hidden auto;margin:-6px -24px;padding:6px 24px;scrollbar-width:thin;scrollbar-color:rgba(23,51,35,.45) transparent}
.af-ti{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:14px}.lada-af .af-ti button{display:grid;justify-items:center;align-content:start;text-align:center;gap:2px;padding:4px 2px 8px;font:500 17px/1.2 ${SANS};transition:opacity .3s}.af-pl{position:relative;display:block;height:142px;width:100%;margin-bottom:6px}.af-pl .ac-fo{position:absolute;left:50%;top:0;width:142px;height:142px;margin-left:-71px;background-size:400% 200%;transform:rotate(var(--r));filter:drop-shadow(0 2px 1.5px rgba(23,51,35,.35));transition:transform .6s cubic-bezier(.2,1.3,.3,1);animation:af-pren .7s calc(.18s + var(--i)*.07s) cubic-bezier(.2,1.3,.3,1) backwards}@keyframes af-pren{from{opacity:0;transform:rotate(calc(var(--r) - 24deg)) scale(1.35)}}
.af-pl:after{content:"";position:absolute;left:50%;bottom:20px;width:48px;height:13px;margin-left:-23px;transform:rotate(calc(var(--r)*-1.6));background:linear-gradient(90deg,rgba(255,255,255,.25),rgba(255,255,255,0) 30%,rgba(0,0,0,.05)),#D9CFAE;opacity:.92;box-shadow:0 1px 2px rgba(60,50,20,.28);transition:background .3s}.af-ti button:not(:disabled):hover .ac-fo{transform:rotate(calc(var(--r)*-.6)) scale(1.07)}.af-ti.tem button:not([aria-pressed=true]){opacity:.5}.af-ti button[aria-pressed=true] .af-pl:after{background:#5E1F22}.lada-af small{font:400 16px/1.2 ${SANS};opacity:.8}.lada-af button:disabled{opacity:.35;cursor:default}
.af-no{padding:3px 8px}.lada-af [aria-pressed=true] .af-no,.lada-af .af-an [aria-pressed=true],.lada-af .af-in [aria-pressed=true]>span{background:#173323;color:#F4EFE3}
.af-an{display:flex;flex-wrap:wrap;gap:4px 8px;margin:10px 0 0 -10px}.lada-af .af-an button{font:500 34px/1 ${SERIF};letter-spacing:-.01em;padding:8px 10px 9px;color:#5F4520;transition:background .2s,color .2s}.lada-af .af-an button:not(:disabled):not([aria-pressed=true]):hover{background:rgba(23,51,35,.1)}
.af-id{min-height:0;display:flex;flex-direction:column}.af-id>div:first-child{display:flex;align-items:baseline;justify-content:space-between;gap:30px;border-bottom:1px solid rgba(23,51,35,.4)}.lada-af .af-id input{width:210px;min-width:0;border:0;background:none;outline:none;padding:10px 0;font:400 18px ${SANS};text-align:right;caret-color:#5E1F22;appearance:none;-webkit-appearance:none}.af-id input::placeholder{color:rgba(23,51,35,.74);opacity:1}.af-id input:focus::placeholder{opacity:.5}.af-id input::-webkit-search-cancel-button{display:none}.af-id>div:first-child:focus-within{border-color:#6E5126;box-shadow:0 1px 0 #6E5126}
.af-in{flex:1;min-height:0;overflow:hidden auto;padding:20px 8px 24px 0;scrollbar-width:thin;scrollbar-color:rgba(23,51,35,.45) transparent;-webkit-mask-image:linear-gradient(#000 calc(100% - 28px),transparent);mask-image:linear-gradient(#000 calc(100% - 28px),transparent)}.af-cl{columns:2;column-gap:40px;padding-left:1px}.af-cl>div{display:grid;grid-template-columns:34px minmax(0,1fr);break-inside:avoid;padding-bottom:12px}.af-cl>div>span{font:500 30px/1.1 ${SERIF};color:#5F4520}.af-in ul{grid-column:2}.lada-af .af-in button{display:flex;align-items:baseline;gap:8px;padding:5px 0;font:400 18px/1.3 ${SANS};max-width:100%}.lada-af .af-in button>span{padding:1px 7px 2px;margin-left:-7px;flex:0 1 auto;overflow-wrap:anywhere;transition:background .2s}.lada-af .af-in .forte>span{font-weight:500}.lada-af .af-in button:not(:disabled):not([aria-pressed=true]):hover>span{background:rgba(23,51,35,.1)}
.af-pe{display:flex;align-items:center;justify-content:space-between;gap:20px;padding-top:20px}.lada-af .af-bt{background:#173323;color:#F4EFE3;font:500 18px/1.2 ${SANS};padding:18px 34px;border-radius:0 22px 0 22px;transition:border-radius .5s cubic-bezier(.2,.8,.2,1),background .3s}.lada-af .af-bt:not(:disabled):hover{border-radius:22px 0 22px 0;background:#2C4934}.lada-af .af-bt:disabled{opacity:1;background:rgba(23,51,35,.2);color:#173323}
@media(max-width:1023px){.af-fo{width:min(720px,100vw);padding:30px 34px 22px}.af-co{display:block;overflow:hidden auto;scrollbar-width:thin;scrollbar-color:rgba(23,51,35,.45) transparent;margin:0 -10px;padding:20px 10px 0}.af-es{overflow:visible;margin:0 0 34px;padding:0}.af-in{overflow:visible;-webkit-mask-image:none;mask-image:none}.af-pe{padding-top:14px}}
@media(max-width:639px){.af-fo{height:100vh;height:100svh;max-height:none;padding:22px 22px 18px}.af-fo:before{inset:-6px}.af-ti{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 6px}.af-cl{columns:1}.af-id>div:first-child{gap:14px}.lada-af .af-id input{width:150px}.lada-af .af-bt{padding:17px 24px}}
@media(prefers-reduced-motion:reduce){.lada-af,.lada-af *{animation:none!important;transition:none!important}}
`
const pub = (title: string, authors: string, kind: string, theme: string, year: string, mais: Partial<Item> = {}) => ({ title, authors, kind, theme, year, abstract: "[Resumo da publicação em até cinco linhas.]", words: "[Palavra-chave]", where: "", link: "", current: false, citation: "", ...mais })
addPropertyControls(Acervo, {
    fonte: { type: ControlType.Enum, title: "Origem", options: ["cms", "painel"], optionTitles: ["Coleção do CMS", "Lista abaixo"], defaultValue: "cms", displaySegmentedControl: true, description: "Coleção do CMS: quem administra publica em CMS, Publicações, sem mexer nesta página." },
    titulo: { type: ControlType.String, title: "Título", defaultValue: "Pesquise o que a Liga publica." },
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
    porVez: { type: ControlType.Number, title: "Por vez", defaultValue: 8, min: 3, max: 30, step: 1, displayStepper: true },
    chamadaBotao: { type: ControlType.String, title: "Link no fim", defaultValue: "Publicar com a Liga" },
    chamadaLink: { type: ControlType.String, title: "Destino", defaultValue: "#agenda" },
})
