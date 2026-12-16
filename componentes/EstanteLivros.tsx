// Estante da LADA: cada integrante é um livro de couro ou tecido. As prateleiras crescem conforme a equipe.
// Clique na lombada: o livro sai da estante e abre. Clique (ou arraste) as páginas para folhear e voltar.
import * as React from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const IMG = { lombadas: "https://framerusercontent.com/images/6Rckf4EyJv8Yso58rcSpTdYWY.webp", capas: "https://framerusercontent.com/images/e1TA6WVPAE2vCmfR0WkJdMtw9Y0.webp", objetos: "https://framerusercontent.com/images/FxtzhnSiUhyaC9Hmxn1tc9xoH6o.webp", e: "https://framerusercontent.com/images/CyQ6GpilHNvvwZbiyRbgviRK8.webp", m: "https://framerusercontent.com/images/sOvLrPjDMKCimjVD3mYEtMEcQ.webp", d: "https://framerusercontent.com/images/Zr4LF0yUOoGMFwQ4Djr9zpUQ.webp", topo: "https://framerusercontent.com/images/S4lUpjZsfCzKkMZDygVqjg9LQg.webp", pe: "https://framerusercontent.com/images/A8k6oauFBGly04sNTfurcngYy0.webp", pd: "https://framerusercontent.com/images/M0UscJx9lTG6O2un7gMVM0xMY.webp", miolo: "https://framerusercontent.com/images/oDVKQ9c8CB4nQmqy9Tlb23zmRd0.webp", mcapa: "https://framerusercontent.com/images/hyIareGustlEkvyhEKgNytOjU.webp", selo: "https://framerusercontent.com/images/wctp6KSMKXlIhoGovpuU5jNnSM.svg" }
// recortes do atlas de lombadas [x, y, largura, altura], cor da capa e se o fundo é claro
const ATLAS = { w: 1583, h: 770 }
const LOMB: { r: number[]; cor: string; claro?: boolean; couro?: boolean }[] = [
    { r: [6, 8, 121, 756], cor: "#2b4a33", couro: true }, { r: [133, 61, 122, 703], cor: "#6b2027", couro: true }, { r: [261, 96, 128, 668], cor: "#5c7038" }, { r: [395, 37, 121, 727], cor: "#243f41" },
    { r: [522, 134, 135, 630], cor: "#b0823c", claro: true }, { r: [663, 72, 125, 692], cor: "#d3c3a4", claro: true }, { r: [794, 6, 135, 758], cor: "#4c3022", couro: true }, { r: [935, 124, 118, 640], cor: "#7c9170", claro: true },
    { r: [1059, 62, 128, 702], cor: "#7d2a35" }, { r: [1193, 104, 126, 660], cor: "#20302a", couro: true }, { r: [1325, 130, 114, 634], cor: "#6b5f28", couro: true }, { r: [1445, 72, 132, 692], cor: "#bfa47c", claro: true },
]
const OBJ_A = { w: 1377, h: 431 }
const OBJ: Record<string, number[]> = { vaso: [6, 6, 376, 419], balanca: [388, 27, 391, 398], pilha: [785, 187, 398, 238], jarro: [1189, 151, 182, 274] }
const GRUPOS = ["Diretoria", "Conselho", "Membros", "Professores orientadores"]
const TIPOS: Record<string, number[]> = { Diretoria: [0, 1, 6, 9], Conselho: [8, 3, 10], Membros: [2, 5, 3, 4, 8, 7, 11, 0, 1, 10], "Professores orientadores": [6, 9, 1, 10] }

interface Pessoa { name: string; role: string; group: string; bio: string; photo?: { src?: string; srcSet?: string; alt?: string }; areas?: string; producao?: string; frase?: string; email?: string; lattes?: string; linkedin?: string }
interface Props { people: Pessoa[]; prateleiras: number; objetos: boolean; style?: React.CSSProperties }
const linhas = (s?: string) => (s || "").split("\n").map((l) => l.trim()).filter(Boolean)
const acaso = (i: number, k = 0) => { const t = Math.sin(i * 91.7 + k * 47.3) * 9973.13; return t - Math.floor(t) }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const recorte = (src: string, A: { w: number; h: number }, r: number[], w: number, h: number): React.CSSProperties => { const sx = w / r[2], sy = h / r[3]; return { backgroundImage: `url(${src})`, backgroundSize: `${A.w * sx}px ${A.h * sy}px`, backgroundPosition: `${-r[0] * sx}px ${-r[1] * sy}px`, backgroundRepeat: "no-repeat" } }

// ------------------------------------------------------------------ páginas
function Pagina({ p, n, lado }: { p: Pessoa; n: number; lado: "e" | "d" }) {
    const tit: React.CSSProperties = { font: `600 1.95em/1.1 ${SERIF}`, margin: "0 0 .8em", color: "#2a1d12" }
    const lista = (t?: string, vazio = "") => <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{(linhas(t).length ? linhas(t) : linhas(vazio)).map((l, i) => <li key={i} style={{ font: `500 1.32em/1.35 ${SERIF}`, padding: ".62em 0", borderTop: "1px solid rgba(74,48,28,.24)" }}>{l}</li>)}</ul>
    const lk: React.CSSProperties = { display: "inline-flex", alignItems: "center", minHeight: "2.9em", font: `500 1.06em/1.2 ${SANS}`, color: "#173323", textDecorationThickness: 1, textUnderlineOffset: 5 }
    let c: React.ReactNode = null
    if (n === 0)
        c = (
            <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: "78%", aspectRatio: "4 / 5", background: "#fbf7ee", padding: ".62em .62em .62em", boxSizing: "border-box", transform: "rotate(-1.4deg)", boxShadow: "0 1px 1px rgba(60,38,18,.35),0 10px 22px -8px rgba(60,38,18,.55)" }}>
                    {p.photo?.src ? <img src={p.photo.src} srcSet={p.photo.srcSet} sizes="400px" alt={p.photo.alt || `Foto de ${p.name}`} draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                        : <div style={{ width: "100%", height: "100%", background: "linear-gradient(160deg,#35523d,#173323)", display: "grid", placeItems: "center", color: "#E3C78F" }}><div style={{ textAlign: "center" }}><img src={IMG.selo} alt="" draggable={false} style={{ width: "7.4em", height: "7.4em", opacity: 0.85 }} /><div style={{ font: `500 1.1em/1.3 ${SERIF}`, marginTop: ".7em" }}>[foto do integrante]</div></div></div>}
                </div>
            </div>
        )
    if (n === 1)
        c = (
            <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <h3 style={{ font: `600 2.9em/1.02 ${SERIF}`, margin: 0, color: "#2a1d12", textWrap: "balance" } as any}>{p.name}</h3>
                <div style={{ font: `500 1.12em/1.4 ${SANS}`, color: "#6d1923", margin: ".8em 0 1.5em" }}>{p.role}{p.group && p.group !== "Membros" ? `, ${p.group}` : ""}</div>
                <p style={{ font: `500 1.42em/1.46 ${SERIF}`, margin: 0, whiteSpace: "pre-line" }}>{p.bio}</p>
            </div>
        )
    if (n === 2) c = <><h4 style={tit}>Áreas de interesse</h4>{lista(p.areas, "[Área de interesse]\n[Área de interesse]\n[Área de interesse]")}</>
    if (n === 3) c = <><h4 style={tit}>Pesquisa e produção</h4>{lista(p.producao, "[Título do artigo ou projeto, ano]\n[Grupo de estudo ou orientação]\n[Evento ou apresentação]")}</>
    if (n === 4) c = <div style={{ height: "100%", display: "flex", alignItems: "center" }}><blockquote style={{ margin: 0, font: `italic 500 2.05em/1.28 ${SERIF}`, color: "#2a1d12", textWrap: "balance" } as any}>{p.frase || "[Uma frase do integrante sobre o Direito Ambiental]"}</blockquote></div>
    if (n === 5)
        c = (
            <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <h4 style={tit}>Para conversar</h4>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                    {p.lattes ? <a href={p.lattes} target="_blank" rel="noopener noreferrer" style={lk}>Currículo Lattes</a> : <span style={lk}>[link do Lattes]</span>}
                    {p.linkedin ? <a href={p.linkedin} target="_blank" rel="noopener noreferrer" style={lk}>LinkedIn</a> : <span style={lk}>[link do LinkedIn]</span>}
                    {p.email && <a href={`mailto:${p.email}`} style={lk}>{p.email}</a>}
                </div>
                <div style={{ marginTop: "auto", alignSelf: "center", textAlign: "center", opacity: 0.8 }}><img src={IMG.selo} alt="" draggable={false} style={{ width: "6.6em", height: "6.6em", filter: "sepia(1) saturate(.7) brightness(.55)" }} /><div style={{ font: `italic 500 1.02em ${SERIF}`, marginTop: ".4em" }}>Acervo da LADA</div></div>
            </div>
        )
    return (
        <div style={{ position: "absolute", inset: 0, padding: lado === "e" ? "9.5% 13% 11% 10%" : "9.5% 10% 11% 13%", boxSizing: "border-box", color: "#3a291a" }}>
            {c}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: "4.6%", textAlign: "center", font: `500 .98em ${SERIF}`, color: "rgba(58,41,26,.72)" }}>{n + 1}</div>
        </div>
    )
}

// ------------------------------------------------------------------ livro aberto
const NT = 14, NPAG = 6
function Livro({ p, tipo, de, sair }: { p: Pessoa; tipo: number; de: DOMRect | null; sair: () => void }) {
    const L = LOMB[tipo]
    const [vp, setVp] = React.useState({ w: window.innerWidth, h: window.innerHeight })
    const [fase, setFase] = React.useState(0), [esp, setEsp] = React.useState(0), [folha, setFolha] = React.useState<null | { a: number; dir: number }>(null)
    const so = vp.w < 820 // celular: uma página por vez
    const W = Math.round(so ? Math.min((vp.w - 22) / 0.515, (vp.h - 150) * 1.495) : Math.min(vp.w * 0.88, (vp.h - 130) * 1.495, 1240)), H = Math.round(W / 1.495)
    const gx = Math.round(W * 0.4997), pw = Math.round((W * 0.452) / NT) * NT, ft = pw / NT
    const ult = so ? NPAG - 1 : NPAG / 2 - 1
    const tiras = React.useRef<(HTMLDivElement | null)[]>([]), sf = React.useRef<(HTMLDivElement | null)[]>([]), sv = React.useRef<(HTMLDivElement | null)[]>([]), sdR = React.useRef<HTMLDivElement>(null), sdL = React.useRef<HTMLDivElement>(null)
    const an = React.useRef({ t: 0, raf: 0, x0: 0, y0: 0, baixo: false, lado: 0, arr: false, id: -1 }), bt = React.useRef<HTMLButtonElement>(null), cx = React.useRef<HTMLDivElement>(null)
    const reduz = false
    React.useEffect(() => {
        const r = () => setVp({ w: window.innerWidth, h: window.innerHeight }), foco = document.activeElement as HTMLElement | null, o = document.documentElement.style.overflow
        window.addEventListener("resize", r); document.documentElement.style.overflow = "hidden"
        const t = [setTimeout(() => setFase(1), 40), setTimeout(() => setFase(2), 820), setTimeout(() => bt.current?.focus({ preventScroll: true }), 80)]
        return () => { t.forEach(clearTimeout); window.removeEventListener("resize", r); document.documentElement.style.overflow = o; cancelAnimationFrame(an.current.raf); foco?.focus?.({ preventScroll: true }) }
    }, [])
    const fechando = React.useRef(false)
    const fechar = () => { if (fechando.current) return; fechando.current = true; cancelAnimationFrame(an.current.raf); setFolha(null); setFase(1); setTimeout(() => setFase(0), 620); setTimeout(sair, 1240) }

    // curva da folha: a borda vai na frente e o papel acompanha, tira a tira
    const desenha = (t: number, dir: number) => {
        const s = Math.sin(Math.PI * t); let ant = 0; const fr = (f: number) => (0.02 + 0.4 * Math.pow(Math.min(f, Math.PI / 2) / (Math.PI / 2), 1.6)).toFixed(3), ve = (f: number) => (0.34 * Math.pow(f < Math.PI / 2 ? 1 : Math.sin(Math.PI - f), 2)).toFixed(3)
        for (let j = 0; j < NT; j++) {
            const u = (j + 0.5) / NT, q = clamp(t + dir * 0.34 * s * (u - 0.42), 0, 1), f = Math.PI * (q * q * (3 - 2 * q)), e = tiras.current[j]; if (!e) continue
            e.style.transform = `${j ? `translateX(${ft}px) ` : ""}rotateY(${(-(f - ant) * 180) / Math.PI}deg)`
            const prox = clamp(t + dir * 0.34 * s * ((j + 1.5) / NT - 0.42), 0, 1), g = Math.PI * (prox * prox * (3 - 2 * prox)), m0 = j ? (ant + f) / 2 : f, m1 = j < NT - 1 ? (f + g) / 2 : f
            if (sf.current[j]) sf.current[j]!.style.background = `linear-gradient(90deg,rgba(44,26,10,${fr(m0)}),rgba(44,26,10,${fr(m1)}))`
            if (sv.current[j]) sv.current[j]!.style.background = `linear-gradient(270deg,rgba(44,26,10,${ve(m0)}),rgba(44,26,10,${ve(m1)}))`
            ant = f
        }
        if (sdR.current) sdR.current.style.opacity = String(s * (1 - t * 0.7)); if (sdL.current) sdL.current.style.opacity = String(s * (0.3 + t * 0.7))
    }
    React.useLayoutEffect(() => { if (folha) desenha(an.current.t, folha.dir) }, [folha])
    const anima = (de: number, ate: number, a: number, dir: number, ms: number) => {
        cancelAnimationFrame(an.current.raf); const t0 = performance.now()
        const q = (n: number) => { const k = clamp((n - t0) / ms, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; an.current.t = de + (ate - de) * e; desenha(an.current.t, dir); if (k < 1) an.current.raf = requestAnimationFrame(q); else { setEsp(ate >= 0.5 ? a + 1 : a); setFolha(null) } }
        an.current.raf = requestAnimationFrame(q)
    }
    const vira = (dir: number) => {
        if (fase !== 2 || folha) return; const a = dir > 0 ? esp : esp - 1; if (a < 0 || a >= ult + (dir > 0 ? 0 : 1)) return
        an.current.t = dir > 0 ? 0 : 1; setFolha({ a, dir }); anima(an.current.t, dir > 0 ? 1 : 0, a, dir, 950)
    }
    React.useEffect(() => {
        const k = (e: KeyboardEvent) => {
            if (e.key === "Escape") fechar(); if (e.key === "ArrowRight") vira(1); if (e.key === "ArrowLeft") vira(-1)
            if (e.key === "Tab" && cx.current) { const f = [...cx.current.querySelectorAll<HTMLElement>("button:not(:disabled),a[href]")].filter((x) => !x.closest("[aria-hidden=true]")); if (!f.length) return; const i = f.indexOf(document.activeElement as HTMLElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus() } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() } }
        }
        window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k)
    })
    // clique vira; arrastar acompanha o dedo
    const desce = (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest("a,button") || fase !== 2 || folha) return; const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, A = an.current; A.baixo = true; A.arr = false; A.x0 = e.clientX; A.y0 = e.clientY; A.id = e.pointerId; A.lado = so ? (x > gx + pw * 0.34 ? 1 : -1) : x > gx ? 1 : -1 }
    const move = (e: React.PointerEvent) => {
        const A = an.current; if (!A.baixo || e.pointerId !== A.id) return; const dx = e.clientX - A.x0
        if (!A.arr) { if (Math.abs(dx) < 9) return; const dir = dx < 0 ? 1 : -1, a = dir > 0 ? esp : esp - 1; if (a < 0 || a >= ult + (dir > 0 ? 0 : 1)) { A.baixo = false; return } A.arr = true; A.lado = dir; A.t = dir > 0 ? 0 : 1; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch {} setFolha({ a, dir }); return }
        A.t = clamp(A.lado > 0 ? -dx / (pw * (so ? 1 : 1.7)) : 1 - dx / (pw * (so ? 1 : 1.7)), 0, 1); desenha(A.t, A.lado)
    }
    const solta = (e: React.PointerEvent) => { const A = an.current; if (!A.baixo) return; A.baixo = false; if (A.arr && folha) { const vai = A.lado > 0 ? A.t > 0.22 : A.t > 0.78, ate = vai ? 1 : 0; anima(A.t, ate, folha.a, A.lado, 260 + 520 * Math.abs(ate - A.t)) } else if (!A.arr && Math.hypot(e.clientX - A.x0, e.clientY - A.y0) < 9) vira(A.lado) }

    // posição da lombada na estante
    const esc = de ? de.height / H : 0.4, ox = de ? de.left + de.width / 2 - vp.w / 2 : 0, oy = de ? de.top + de.height / 2 - vp.h / 2 : 0
    const esp3 = Math.round(W * 0.058)
    const desloc = so ? -(W * 0.5 + (W * 0.515 - vp.w) / 2 - (W - vp.w) / 2) + W * 0.0 : 0
    const meio = so ? desloc : fase === 2 ? 0 : -W / 4
    const tr = fase === 0 ? `translate3d(${ox - W / 4 + (so ? 0 : 0)}px,${oy}px,0) scale(${esc})` : `translate3d(${meio}px,0,0) scale(1)`
    const eixo = fase === 0 ? "rotateY(90deg)" : "rotateY(0deg)"
    const ease = "cubic-bezier(.3,.7,.2,1)", durM = reduz ? 0 : 780
    const papel = (x: number): React.CSSProperties => ({ backgroundImage: `url(${IMG.miolo})`, backgroundSize: `${W}px ${H}px`, backgroundPosition: `${-x}px 0`, backgroundRepeat: "no-repeat" })
    const borda = (x: number, w: number): React.ReactNode => <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${IMG.mcapa}),linear-gradient(${L.cor},${L.cor})`, backgroundBlendMode: "soft-light,normal", backgroundSize: `${W}px ${H}px,auto`, backgroundPosition: `${-x}px 0,0 0`, WebkitMaskImage: `url(${IMG.mcapa})`, maskImage: `url(${IMG.mcapa})`, WebkitMaskSize: `${W}px ${H}px`, maskSize: `${W}px ${H}px`, WebkitMaskPosition: `${-x}px 0`, maskPosition: `${-x}px 0` } as any} />
    const baixoD = folha ? (so ? folha.a + 1 : folha.a * 2 + 3) : so ? esp : esp * 2 + 1, baixoE = folha ? folha.a * 2 : esp * 2
    const frente = folha ? (so ? folha.a : folha.a * 2 + 1) : 0, verso = folha ? folha.a * 2 + 2 : 0
    const cr = [(tipo % 4) * 420, Math.floor(tipo / 4) * 596, 420, 596]
    const ink = L.claro ? "#4a2c12" : "#ecd39a"
    const btn: React.CSSProperties = { font: `500 16px ${SANS}`, minHeight: 46, padding: "0 20px", borderRadius: 24, border: "1px solid rgba(244,239,227,.38)", background: "rgba(16,38,26,.45)", color: "#F4EFE3", cursor: "pointer" }
    const atual = esp, total = ult + 1
    return (
        <div ref={cx} role="dialog" aria-modal="true" aria-label={`Livro de ${p.name}, ${p.role}`} style={{ position: "fixed", inset: 0, zIndex: 90, overflow: "hidden", display: "grid", placeItems: "center", touchAction: "pan-y" }}>
            <style>{`.lada-lv button:focus-visible,.lada-lv a:focus-visible{outline:2px solid #BF9B5E;outline-offset:3px}.lada-lv button:disabled{opacity:.35;cursor:default}.lada-lv button:not(:disabled):hover{background:rgba(16,38,26,.85)!important}`}</style>
            <div onClick={fechar} style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 90% at 50% 45%,rgba(14,28,19,.78),rgba(6,13,9,.94))", WebkitBackdropFilter: "blur(7px)", backdropFilter: "blur(7px)", opacity: fase ? 1 : 0, transition: "opacity .6s" }} />
            <div className="lada-lv" style={{ position: "absolute", left: "50%", top: `calc(50% - ${so ? 22 : 12}px)`, width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2, perspective: 2600, perspectiveOrigin: "50% 42%", pointerEvents: "none" }}>
                <div onPointerDown={desce} onPointerMove={move} onPointerUp={solta} onPointerCancel={solta} style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: tr, transition: `transform ${durM}ms ${ease}`, cursor: fase === 2 ? "pointer" : "default", pointerEvents: fase === 2 ? "auto" : "none", userSelect: "none", WebkitUserSelect: "none", fontSize: so ? Math.max(12.4, W / 52) : W / 70 }}>
                    <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transformOrigin: "75% 50%", transform: eixo, transition: `transform ${durM}ms ${ease}` }}>
                        {/* sombra no fundo */}
                        <div style={{ position: "absolute", left: fase === 2 ? "1%" : "50%", right: "1%", top: "4%", bottom: "-1%", transition: "left .9s", borderRadius: 10, boxShadow: "0 50px 90px -10px rgba(0,0,0,.75),0 18px 34px rgba(0,0,0,.45)", opacity: fase ? 1 : 0 }} />
                        {/* metade direita: contracapa + página */}
                        <div style={{ position: "absolute", left: gx, top: 0, width: W - gx, height: H }}>{borda(gx, W - gx)}<div style={{ position: "absolute", inset: 0, ...papel(gx) }} />
                            <div style={{ position: "absolute", left: 0, top: 0, width: pw, height: H }}>{baixoD < NPAG && <Pagina p={p} n={baixoD} lado="d" />}</div>
                            <div ref={sdR} style={{ position: "absolute", left: 0, top: "1.5%", bottom: "1.8%", width: pw, opacity: 0, background: "linear-gradient(90deg,rgba(48,28,10,.55),rgba(48,28,10,.12) 55%,transparent)", pointerEvents: "none" }} />
                        </div>
                        {/* lombada de lado, só aparece enquanto o livro sai da estante */}
                        <div aria-hidden style={{ position: "absolute", left: gx - esp3, top: 0, width: esp3, height: H, transformOrigin: "100% 50%", transform: "rotateY(-90deg)", ...recorte(IMG.lombadas, ATLAS, L.r, esp3, H), opacity: fase === 2 ? 0 : 1, transition: "opacity .2s .3s" }} />
                        {/* capa: gira e vira a metade esquerda */}
                        <div style={{ position: "absolute", left: gx, top: 0, width: W - gx, height: H, transformStyle: "preserve-3d", transformOrigin: "0 50%", transform: fase === 2 ? "rotateY(-180deg)" : "rotateY(0deg)", transition: `transform ${fase === 2 ? 1050 : 560}ms cubic-bezier(.45,.05,.25,1)`, zIndex: 2 }}>
                            <div aria-hidden style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", borderRadius: "3px 8px 8px 3px", ...recorte(IMG.capas, { w: 1680, h: 1788 }, cr, W - gx, H), display: "grid", placeItems: "center", textAlign: "center" }}>
                                <div style={{ color: ink, padding: "0 14%", textShadow: L.claro ? "0 1px 0 rgba(255,255,255,.35)" : "0 1px 1px rgba(0,0,0,.6),0 -1px 0 rgba(255,240,200,.25)" }}><img src={IMG.selo} alt="" style={{ width: "7em", height: "7em", filter: L.claro ? "sepia(1) saturate(1.4) brightness(.45)" : "sepia(.35) saturate(1.3) brightness(1.05)" }} /><div style={{ font: `600 2.5em/1.08 ${SERIF}`, margin: ".6em 0 .4em" }}>{p.name}</div><div style={{ font: `500 1.05em ${SANS}` }}>{p.role}</div></div>
                            </div>
                            <div style={{ position: "absolute", inset: 0, width: gx, left: 0, transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>{borda(0, gx)}<div style={{ position: "absolute", inset: 0, ...papel(0) }} />
                                <div style={{ position: "absolute", right: 0, top: 0, width: pw, height: H }}>{!so && <Pagina p={p} n={baixoE} lado="e" />}</div>
                                <div ref={sdL} style={{ position: "absolute", right: 0, top: "1.5%", bottom: "1.8%", width: pw, opacity: 0, background: "linear-gradient(270deg,rgba(48,28,10,.5),rgba(48,28,10,.1) 60%,transparent)", pointerEvents: "none" }} />
                            </div>
                        </div>
                        {/* folha que vira */}
                        {folha && (
                            <div aria-hidden style={{ position: "absolute", left: gx, top: 0, width: pw, height: H, transformStyle: "preserve-3d", transform: "translateZ(1.5px)", zIndex: 3, pointerEvents: "none" }}>
                                {(() => {
                                    const monta = (j: number): React.ReactNode => j >= NT ? null : (
                                        <div ref={(e) => { tiras.current[j] = e }} style={{ position: "absolute", left: 0, top: 0, width: ft, height: H, transformStyle: "preserve-3d", transformOrigin: "0 50%" }}>
                                            <div style={{ position: "absolute", left: 0, top: 0, width: ft + 0.8, height: H, overflow: "hidden", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}><div style={{ position: "absolute", left: -j * ft, top: 0, width: pw, height: H, ...papel(gx) }}><Pagina p={p} n={frente} lado="d" /></div><div ref={(e) => { sf.current[j] = e }} style={{ position: "absolute", inset: "1.4% 0 1.8%" }} /></div>
                                            <div style={{ position: "absolute", left: 0, top: 0, width: ft + 0.8, height: H, overflow: "hidden", transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}><div style={{ position: "absolute", left: -(pw - (j + 1) * ft), top: 0, width: pw, height: H, ...papel(gx - pw) }}>{!so && verso < NPAG && <Pagina p={p} n={verso} lado="e" />}</div><div ref={(e) => { sv.current[j] = e }} style={{ position: "absolute", inset: "1.4% 0 1.8%" }} /></div>
                                            {monta(j + 1)}
                                        </div>
                                    )
                                    return monta(0)
                                })()}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="lada-lv" style={{ position: "absolute", left: 0, right: 0, bottom: so ? 18 : 22, display: "flex", justifyContent: "center", alignItems: "center", gap: so ? 8 : 14, opacity: fase === 2 ? 1 : 0, transition: "opacity .4s", color: "#F4EFE3", font: `500 16px ${SANS}` }}>
                <button type="button" style={btn} disabled={atual === 0} onClick={() => vira(-1)}>{so ? "Voltar" : "Voltar página"}</button>
                <span aria-live="polite" style={{ minWidth: 74, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{atual + 1} de {total}</span>
                <button type="button" style={btn} disabled={atual >= ult} onClick={() => vira(1)}>{so ? "Virar" : "Virar página"}</button>
            </div>
            <div className="lada-lv" style={{ position: "absolute", right: so ? 12 : 26, top: so ? 12 : 24, opacity: fase ? 1 : 0, transition: "opacity .4s" }}><button ref={bt} type="button" onClick={fechar} style={btn}>Fechar livro</button></div>
        </div>
    )
}

// ------------------------------------------------------------------ estante
type Peca = { t: "livro" | "enfeite" | "objeto"; i: number; k: any; x: number; w: number; h: number; rot?: number }
function arruma(people: Pessoa[], W: number, minimo: number, objetos: boolean) {
    const cel = W < 700, hS = Math.round(cel ? clamp(W * 0.66, 215, 260) : clamp(W * 0.245, 240, 336)), s = hS / 700, marg = Math.round(88 * s + 4), dentro = W - marg * 2
    const q = (0.765 * hS) / 758, larg = cel ? 1.5 : 1.4
    const med = (k: number) => ({ w: Math.round(LOMB[k].r[2] * q * larg), h: Math.round(LOMB[k].r[3] * q) })
    const ob = (k: string) => ({ w: Math.round(OBJ[k][2] * s * 0.92), h: Math.round(OBJ[k][3] * s * 0.92) })
    const P: { pecas: Peca[]; x: number; rot: { x: number; t: string }[] }[] = [{ pecas: [], x: 0, rot: [] }]
    const nomes = Object.keys(OBJ); let no = 0, ne = 0
    const curto = (g: string) => (g === "Professores orientadores" ? "Orientadores" : g), cota = Math.ceil(people.length / Math.max(1, minimo)), fim = { v: 0 }
    const por = (t: Peca["t"], i: number, k: any, m: { w: number; h: number }, folga = 1) => { const a = P[P.length - 1]; a.pecas.push({ t, i, k, x: a.x, ...m }); a.x += m.w + folga }
    const grupos = [...GRUPOS, ...people.map((p) => p.group).filter((g) => !GRUPOS.includes(g))].filter((g, i, a) => a.indexOf(g) === i)
    const ordem = ["Diretoria", "Conselho", "Professores orientadores", "Membros"]; grupos.sort((a, b) => (ordem.indexOf(a) + 9) % 10 - ((ordem.indexOf(b) + 9) % 10))
    grupos.sort((a, b) => { const f = (g: string) => (ordem.indexOf(g) < 0 ? 9 : ordem.indexOf(g)); return f(a) - f(b) })
    for (const g of grupos) {
        const gente = people.map((p, i) => ({ p, i })).filter((x) => x.p.group === g); if (!gente.length) continue
        const tipos = TIPOS[g] || TIPOS.Membros, tam = gente.map((_, n) => med(tipos[n % tipos.length])), soma = tam.reduce((a, m) => a + m.w + 1, 0)
        let a = P[P.length - 1]
        if (a.x > 0 && P.length < minimo && a.pecas.filter((z) => z.t === "livro").length >= cota * 0.75) { P.push({ pecas: [], x: 0, rot: [] }); a = P[P.length - 1]; fim.v = 0 }
        if (a.x > 0) { const o = nomes[no % nomes.length], mo = ob(o), com = objetos && dentro - a.x > mo.w + 26 + Math.min(soma, dentro * 0.3); if (com) { a.x += 14; por("objeto", 0, o, mo, 18); no++ } else a.x += Math.round(40 * s + 14); if (dentro - a.x < Math.min(soma, tam[0].w * 2.2)) { P.push({ pecas: [], x: 0, rot: [] }); a = P[P.length - 1] } }
        a = P[P.length - 1]; if (a.x > 0) a.x = Math.max(a.x, fim.v); let rotulado = false
        gente.forEach(({ i }, n) => { let b = P[P.length - 1]; if (b.x + tam[n].w > dentro) { P.push({ pecas: [], x: 0, rot: [] }); b = P[P.length - 1] } if (!rotulado || !b.pecas.some((z) => z.t === "livro")) { if (!rotulado || b.x === 0) { b.rot.push({ x: b.x, t: curto(g) }); fim.v = b.x + curto(g).length * (cel ? 6.6 : 7.8) + 34 }; rotulado = true } por("livro", i, tipos[n % tipos.length], tam[n]) })
    }
    while (P.length < minimo) P.push({ pecas: [], x: 0, rot: [] })
    // completa as prateleiras com livros sem nome e objetos
    P.forEach((a, n) => {
        let alt = 0
        for (let guarda = 0; guarda < 14; guarda++) {
            const R = dentro - a.x; if (R < 34) break
            const o = nomes[no % nomes.length], mo = ob(o)
            if (objetos && alt % 2 === 0 && R > mo.w + 24) { a.x += 12; a.pecas.push({ t: "objeto", i: 0, k: o, x: a.x, ...mo }); a.x += mo.w + 14; no++ }
            else { const qt = 3 + Math.floor(acaso(n + guarda, 3) * 4); for (let z = 0; z < qt; z++) { const k = [6, 3, 0, 10, 8, 2, 9, 1, 5, 7][(ne++ * 3 + n) % 10], m = med(k); const w = Math.round(m.w * 0.8); if (a.x + w > dentro) break; const deita = z === qt - 1 && a.x + w + m.h * 0.14 + 8 < dentro && acaso(n, z) > 0.3; a.pecas.push({ t: "enfeite", i: 0, k, x: a.x + (deita ? Math.round(m.h * 0.13) : 0), w, h: m.h, rot: deita ? -7.6 : 0 }); a.x += w + 1 + (deita ? Math.round(m.h * 0.14) : 0); if (deita) break } }
            alt++
        }
        // distribui a sobra antes dos objetos
        const sobra = dentro - a.x, obs = a.pecas.filter((p) => p.t === "objeto").length
        if (sobra > 0) { if (obs) { let ac = 0; a.pecas.forEach((p) => { if (p.t === "objeto") ac += sobra / obs / 2; p.x += ac; if (p.t === "objeto") ac += sobra / obs / 2 }); a.rot.forEach((r) => { const l = a.pecas.find((p) => p.t === "livro" && p.x >= r.x); if (l) r.x = l.x }) } }
    })
    return { P, hS, s, marg, cel, dentro }
}

/**
 * Estante de livros
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function EstanteLivros({ people = [], prateleiras = 3, objetos = true, style }: Props) {
    const ref = React.useRef<HTMLDivElement>(null)
    const [W, setW] = React.useState(1200), [aberto, setAberto] = React.useState<null | { i: number; tipo: number; de: DOMRect }>(null)
    const estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    React.useLayoutEffect(() => { const e = ref.current; if (!e) return; const m = () => setW(e.offsetWidth || 1200); m(); const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect() }, [])
    React.useEffect(() => { if (estatico || !ref.current) return; const o = new IntersectionObserver((x) => { if (x.some((e) => e.isIntersecting)) { [IMG.capas, IMG.miolo, IMG.mcapa].forEach((s) => { const i = new Image(); i.src = s }); o.disconnect() } }, { rootMargin: "300px" }); o.observe(ref.current); return () => o.disconnect() }, [])
    const { P, hS, s, marg, cel } = React.useMemo(() => arruma(people, W, prateleiras, objetos), [people, W, prateleiras, objetos])
    const topo = Math.round(40 * s * 1.15), lm = [559, 683, 534].map((v) => v * s), post = 61 * s
    return (
        <div ref={ref} className="lada-es" style={{ position: "relative", width: "100%", paddingTop: topo, paddingBottom: topo, boxSizing: "border-box", filter: "drop-shadow(0 40px 50px rgba(3,10,6,.55))", ...style }}>
            <style>{`
.lada-es button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}
.lada-bk{position:absolute;transform-origin:50% 100%;transition:transform .42s cubic-bezier(.2,.8,.2,1),filter .3s;box-shadow:9px -3px 16px 1px rgba(0,0,0,.5),1px 0 2px rgba(0,0,0,.6);border-radius:4px 4px 2px 2px}
@media(hover:hover){.lada-es button.lada-bk:hover{transform:translateY(-9%) scale(1.035);filter:brightness(1.1);z-index:5}}
.lada-es button.lada-bk:focus-visible{transform:translateY(-9%) scale(1.035);z-index:5;outline:2px solid #E3C78F;outline-offset:3px}`}</style>
            <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: topo, backgroundImage: `url(${IMG.topo})`, backgroundSize: "100% 100%", borderRadius: "4px 4px 0 0", boxShadow: "inset 0 2px 0 rgba(255,220,170,.16)" }} />
            <div role="list" aria-label="Integrantes da LADA">
                {P.map((a, n) => (
                    <div key={n} role="presentation" style={{ position: "relative", height: hS, backgroundColor: "#24150d", backgroundImage: `url(${IMG.e}),url(${IMG.d}),url(${IMG.m})`, backgroundSize: `${lm[0]}px ${hS}px,${lm[2]}px ${hS}px,${lm[1]}px ${hS}px`, backgroundPosition: `0 0,100% 0,${lm[0]}px 0`, backgroundRepeat: "no-repeat,no-repeat,repeat-x" }}>
                        {a.pecas.map((p, j) => {
                            const base: React.CSSProperties = { left: marg + p.x, bottom: Math.round(47 * s), width: p.w, height: p.h }
                            if (p.t === "objeto") return <div key={j} aria-hidden style={{ position: "absolute", ...base, ...recorte(IMG.objetos, OBJ_A, OBJ[p.k], p.w, p.h), filter: "brightness(.92) drop-shadow(8px 4px 8px rgba(0,0,0,.55))" }} />
                            const L = LOMB[p.k]
                            if (p.t === "enfeite") return <div key={j} aria-hidden className="lada-bk" style={{ ...base, ...recorte(IMG.lombadas, ATLAS, L.r, p.w, p.h), filter: "brightness(.66) saturate(.78)", transform: p.rot ? `rotate(${p.rot}deg)` : undefined, transformOrigin: "0 100%" }} />
                            const g = people[p.i], tinta = L.claro ? "#3a2110" : "#f1dba6", some = aberto?.i === p.i
                            return (
                                <div key={j} role="listitem" style={{ position: "absolute", ...base, zIndex: 2 }}>
                                    <button type="button" className="lada-bk" aria-label={`Abrir o livro de ${g.name}, ${g.role}`} onClick={(e) => !estatico && setAberto({ i: p.i, tipo: p.k, de: e.currentTarget.getBoundingClientRect() })} style={{ position: "absolute", inset: 0, ...recorte(IMG.lombadas, ATLAS, L.r, p.w, p.h), visibility: some ? "hidden" : "visible" }}>
                                        <span style={{ position: "absolute", left: "9%", right: "9%", top: "9.5%", bottom: "9.5%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, writingMode: "vertical-rl", textAlign: "center", color: tinta, ...(L.couro ? { background: "linear-gradient(90deg,rgba(0,0,0,.5),rgba(20,8,4,.34) 30%,rgba(20,8,4,.34) 70%,rgba(0,0,0,.5))", boxShadow: "inset 0 0 0 1px rgba(227,200,143,.55),inset 0 0 0 3px rgba(0,0,0,.22),inset 0 0 0 4px rgba(227,200,143,.25)", borderRadius: 2 } : {}) }}>
                                            <span style={{ font: `600 ${clamp(p.w * 0.33, 13, 20)}px/1.05 ${SERIF}`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxHeight: "94%", textShadow: L.claro ? "0 1px 0 rgba(255,255,255,.4)" : "0 1px 1px rgba(0,0,0,.75)" }}>{g.name}</span>
                                            <span style={{ font: `500 ${clamp(p.w * 0.215, 10, 13.5)}px/1.1 ${SANS}`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxHeight: "94%", opacity: 0.92, textShadow: L.claro ? "none" : "0 1px 1px rgba(0,0,0,.75)" }}>{g.role}</span>
                                        </span>
                                    </button>
                                </div>
                            )
                        })}
                        {/* sombra da tábua de cima e penumbra do lado esquerdo */}
                        <div aria-hidden style={{ position: "absolute", left: post, right: post, top: 0, height: "46%", background: "linear-gradient(rgba(8,4,2,.55),rgba(8,4,2,.12) 45%,transparent)", pointerEvents: "none", zIndex: 3 }} />
                        <div aria-hidden style={{ position: "absolute", left: post, width: "17%", top: 0, bottom: Math.round(47 * s), background: "linear-gradient(90deg,rgba(8,4,2,.24),transparent)", pointerEvents: "none", zIndex: 3 }} />
                        {a.rot.map((r, j) => <div key={"r" + j} aria-hidden style={{ position: "absolute", left: marg + r.x + 2, bottom: Math.round(4 * s), height: Math.round(36 * s) + 4, padding: "0 10px", display: "flex", alignItems: "center", font: `600 ${cel ? 11.5 : 13.5}px/1 ${SANS}`, color: "#2b1a0c", whiteSpace: "nowrap", borderRadius: 2, background: "linear-gradient(180deg,#f2d999,#c79f57 55%,#a87f3d)", boxShadow: "0 1px 0 rgba(255,245,210,.7) inset,0 2px 4px rgba(0,0,0,.6)", zIndex: 4 }}>{r.t}</div>)}
                    </div>
                ))}
            </div>
            {[IMG.pe, IMG.pd].map((u, i) => <div key={i} aria-hidden style={{ position: "absolute", top: topo, bottom: topo, [i ? "right" : "left"]: 0, width: post, backgroundImage: `url(${u})`, backgroundSize: `${post}px auto`, boxShadow: i ? "inset 1px 0 0 rgba(0,0,0,.5),-5px 0 9px rgba(0,0,0,.4)" : "inset -1px 0 0 rgba(0,0,0,.5),5px 0 9px rgba(0,0,0,.4)" } as any} />)}
            <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: topo, backgroundImage: `linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,.1) 40%,rgba(0,0,0,.35)),url(${IMG.topo})`, backgroundSize: "100% 100%", borderRadius: "0 0 4px 4px" }} />
            {aberto && createPortal(<Livro p={people[aberto.i]} tipo={aberto.tipo} de={aberto.de} sair={() => setAberto(null)} />, document.body)}
        </div>
    )
}

const BIO = "[Mini bio de até 300 caracteres: semestre, área de interesse e pesquisa em andamento.]"
const pessoa = (role: string, group: string, name = "[Nome do integrante]") => ({ name, role, group, bio: BIO, areas: "", producao: "", frase: "", email: "" })
EstanteLivros.displayName = "Estante de livros"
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
                areas: { type: ControlType.String, title: "Áreas", displayTextArea: true, defaultValue: "", description: "Uma por linha (página 3)." },
                producao: { type: ControlType.String, title: "Produção", displayTextArea: true, defaultValue: "", description: "Um item por linha (página 4)." },
                frase: { type: ControlType.String, title: "Frase", displayTextArea: true, defaultValue: "" },
                email: { type: ControlType.String, title: "E-mail", defaultValue: "" },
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
    prateleiras: { type: ControlType.Number, title: "Prateleiras", defaultValue: 3, min: 1, max: 8, step: 1, displayStepper: true, description: "Mínimo. A estante cresce sozinha quando entram mais integrantes." },
    objetos: { type: ControlType.Boolean, title: "Objetos", defaultValue: true },
})
