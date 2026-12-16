// Árvore de luz: a Visão é a copa, a Missão é o tronco, os Valores são as raízes, e as raízes seguem pela terra até a Nossa rede,
// como fazem os fungos que ligam uma árvore à outra na mata. Tudo é feito de pontos de vagalume, acesos conforme a pessoa rola.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
const SERIF = '"Cormorant Garamond", Georgia, serif', SANS = '"Jost", "Helvetica Neue", sans-serif', FOLHA = 640
const lim = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t, suave = (t: number) => t * t * (3 - 2 * t)
interface Parte { nome: string; titulo: string; texto: string }
interface No { nome: string; perfil: string; link: string; icone: string }
interface Props { visao: Parte; missao: Parte; valores: Parte; tituloRede: string; textoRede: string; rede: No[]; cor: string; brilho: string; style?: React.CSSProperties }
const VI = { nome: "Visão", titulo: "Ser referência estudantil", texto: "Ser reconhecida como a principal liga acadêmica de Direito Ambiental do país, com produção citada e debates relevantes." }, MI = { nome: "Missão", titulo: "Formar e produzir conhecimento", texto: "Desenvolver pesquisa jurídica de qualidade sobre meio ambiente e clima, com rigor acadêmico e compromisso público." }, VA = { nome: "Valores", titulo: "Rigor, diálogo e cuidado", texto: "Ética na pesquisa, pluralidade de ideias, sustentabilidade e colaboração entre gerações de estudantes." }
const REDE = [{ nome: "PUC-SP", perfil: "@puc_sp", link: "https://www.instagram.com/puc_sp/", icone: "faculdade" }, { nome: "GEDA", perfil: "@gedapucsp", link: "https://www.instagram.com/gedapucsp/", icone: "folha" }, { nome: "PUC-SP no Clima", perfil: "[@ do Instagram]", link: "", icone: "clima" }]
const DESENHO: Record<string, React.ReactNode> = {
    faculdade: <><path d="M10 25 32 12l22 13Z" /><path d="M12 52h40M10 57h44" /><path d="M17 30v17M27 30v17M37 30v17M47 30v17" /></>,
    folha: <><path d="M14 50C8 28 22 12 52 11c1 30-12 45-34 41" /><path d="M11 56C19 42 29 31 42 22" /><path d="M24 38l-2-11M31 31l12 1" /></>,
    clima: <><circle cx="32" cy="25" r="9.5" /><path d="M32 4.500v6M46.500 10.500l-4.200 4.200M53 25h-6M17.500 10.500l4.200 4.200M11 25h6" /><path d="M8 45c6-5 10-5 16 0s10 5 16 0 10-5 16 0M8 55c6-5 10-5 16 0s10 5 16 0 10-5 16 0" /></>,
    liga: <><path d="M32 57V30M32 44 19 33M32 39l13-10" /><circle cx="32" cy="19" r="12" /><circle cx="17" cy="30" r="6" /><circle cx="47" cy="27" r="6" /></>,
}
/** Desenha a árvore inteira em coordenadas do bloco. Cada fio de luz sai de uma folha, desce pelo tronco e termina numa raiz ou num dos perfis. */
function plantar(W: number, H: number, m: boolean, tx: DOMRect[], nos: { x: number; y: number; r: number }[]) {
    let sem = 11; const r = (a = 1, b = 0) => { sem = (sem * 16807) % 2147483647; return b + (sem / 2147483647) * (a - b) }
    const L: number[] = [], C = 10 // x, y, tamanho, força, fio, distância, tom, fase, grupo, atravessa texto?
    const [vi, mi, va] = tx, cx = m ? W * 0.56 : W * 0.715, topo = m ? 8 : 16, altura = m ? Math.max(200, vi.top - 60) : Math.min(560, mi.top - 40), eixo = m ? W - 52 : 0
    const P0 = m ? [eixo - 14, vi.top - 26] : [W * 0.648, topo + altura * 0.98], P1 = m ? [eixo + 4, (vi.bottom + mi.top) / 2] : [W * 0.588, mi.top + mi.height * 0.42], P2 = m ? [eixo - 6, (mi.bottom + va.top) / 2] : [W * 0.545, va.top + va.height * 0.2], P3 = m ? [eixo, va.bottom + 10] : [W * 0.53, va.top + va.height * 0.86]
    const grosso = m ? 11 : 30, n = m ? 30 : 55, pas = m ? 8.5 : 9.5
    const ramos = m ? [-172, -138, -104, -72, -38] : [-176, -152, -126, -102, -78, -54, -28, -6], rx = m ? W * 0.43 : Math.min(W * 0.265, 400), ry = altura * 0.47, cy = topo + ry + 4
    const fora = (x: number, y: number, f = m ? 10 : 26) => { let a = 1; tx.forEach((b) => { const d = Math.max(b.left - f - x, x - b.right - f, b.top - f - y, y - b.bottom - f); a = Math.min(a, lim(d / 26 + 0.08)) }); return a }
    const fio = (w: number[][], k: number, g: number, te: number, atr = 0, alto = 1) => { // curva suave pelos pontos [x, y, abertura]
        let s = 0, px = 0, py = 0, prox = r(pas); const A = w.map((q) => q)
        for (let i = 0; i < A.length - 1; i++) { const a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(A.length - 1, i + 2)], N = Math.max(6, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3))
            for (let j = i ? 1 : 0; j <= N; j++) { const t = j / N, t2 = t * t, t3 = t2 * t, f = (z: number) => 0.5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * t2 + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * t3), x = f(0), y = f(1), o = mix(b[2], c[2], suave(t)); if (i || j) { const l = Math.hypot(x - px, y - py); s += l; if (s >= prox) { prox = s + pas * r(1.3, 0.7); const nx = -(y - py) / (l || 1), ny = (x - px) / (l || 1), gi = te + s * 0.0062, la = Math.sin(gi) * o, fu = 0.5 + 0.5 * Math.cos(gi), X = x + nx * la + r(1.6) - 0.8, Y = y + ny * la + r(1.6) - 0.8, gr = o / grosso; L.push(X, Y, r(1.9, 1.15) * (0.75 + 0.4 * fu) * alto, (0.34 + 0.52 * mix(0.75, fu, lim(gr * 2))) * (atr ? 1 : fora(X, Y, m ? 8 : 4)), k, s, r() < 0.3 ? 1 : 0, r(6.28), g, atr) } } px = x; py = y } }
        return s
    }
    for (let k = 0; k < n; k++) {
        const R = ramos[k % ramos.length], a = ((R + r(8) - 4) * Math.PI) / 180, sub = Math.floor(k / ramos.length) % 4, a2 = a + (sub - 1.5) * 0.3, M = [cx + Math.cos(a) * rx * 0.46, cy + ry * 0.3 + Math.sin(a) * ry * 0.62, grosso * 0.34], S = [cx + Math.cos(a2) * rx * 0.76, cy + Math.sin(a2) * ry * 0.78 + ry * 0.14, grosso * 0.14], l = 1 - r(0.12), T = [cx + Math.cos(a2 + (r() - 0.5) * 0.34) * rx * l, cy + Math.sin(a2 + (r() - 0.5) * 0.34) * ry * l + (Math.sin(a) > -0.3 ? ry * 0.22 : 0), 0], te = (k / n) * 6.283 * 3
        // folhagem: um punhado de luzes em volta da ponta e do galho fino
        for (let j = 0; j < (m ? 17 : 26); j++) { const q = r(), g = r(6.283), ra = (m ? 20 : 38) * Math.sqrt(r()), X = mix(S[0], T[0], q) + Math.cos(g) * ra, Y = mix(S[1], T[1], q) + Math.sin(g) * ra * 0.78; L.push(X, Y, r(2.5, 1.1), r(0.85, 0.3) * fora(X, Y), k, -r(60), r() < 0.55 ? 1 : 0, r(6.28), -1, 0) }
        const no = k % 5 < (m ? 5 : 4) && nos.length ? k % nos.length : -1, w = [T, S, M, [...P0, grosso * 0.92], [...P1, grosso * 0.78], [...P2, grosso * 0.86], [...P3, grosso * 1.15]]
        if (no >= 0) { const q = nos[no], ant = m && no > 0 ? nos.slice(0, no) : []; if (m) ant.forEach((z) => w.push([z.x + z.r + 5, z.y, 4])); const de = m ? -Math.PI / 2 : Math.atan2(P3[1] + 40 - q.y, P3[0] - q.x) * 0.55 - Math.PI / 2 * 0.45, E = [q.x + Math.cos(de) * q.r, q.y + Math.sin(de) * q.r]; if (!m) w.push([mix(P3[0], E[0], 0.3) + r(26) - 13, mix(P3[1], E[1], 0.46) + 10, grosso * 0.5], [mix(P3[0], E[0], 0.74) + r(20) - 10, mix(P3[1], E[1], 0.74) - 4, grosso * 0.26]); w.push([E[0], E[1], 1.5]); const se = k % 2 ? 1 : -1; for (let j = 1; j <= 7; j++) { const g = de + se * j * 0.45 * r(1.06, 0.94), rr = q.r + r(5) - 2.5; w.push([q.x + Math.cos(g) * rr, q.y + Math.sin(g) * rr, 1]) } fio(w, k, no, te) }
        else { const g = (m ? r(2.9, 1.7) : r(2.95, 0.5)), c = m ? r(90, 40) : r(330, 130); w.push([P3[0] + Math.cos(g) * c * 0.5, P3[1] + 24 + Math.sin(g) * c * 0.24, grosso * 0.3], [P3[0] + Math.cos(g + 0.2) * c, P3[1] + 34 + Math.sin(g + 0.2) * c * 0.5, 0]); fio(w, k, -1, te) }
    }
    // galhos que saem do tronco e sublinham cada palavra
    const noEixo = (y: number) => { const p = [P0, P1, P2, P3]; for (let i = 0; i < 3; i++) if (y <= p[i + 1][1] || i === 2) { const t = lim((y - p[i][1]) / (p[i + 1][1] - p[i][1] || 1)); return mix(p[i][0], p[i + 1][0], t) } return P3[0] }
    ;(tx as any[]).forEach((b, i) => { const q = b.palavra, y = q.bottom + (m ? 2 : 4), dir = !m && q.left > noEixo(y) ? 1 : -1, x0 = noEixo(y + 60), ini = dir > 0 ? q.left - 8 : Math.min(b.right, b.sub + 26), fim = dir > 0 ? q.right + 6 : q.left; for (let k = 0; k < (m ? 2 : 4); k++) fio([[x0, y + (m ? 34 : 90) + k * 7, 2], [mix(x0, ini, 0.45), y + (m ? 12 : 40) + k * 3, 3], [ini, y + 4, 2.5], [mix(ini, fim, 0.5), y + 1, 2], [fim - dir * r(36) , y + 3, 0]], 200 + i * 9 + k, -1, k * 1.7, 1, 0.9) })
    const q = L.length / C, ord = Array.from({ length: q }, (_, i) => i).sort((a, b) => L[a * C + 1] - L[b * C + 1]), D = new Float32Array(q * C); ord.forEach((o, i) => { for (let z = 0; z < C; z++) D[i * C + z] = L[o * C + z] })
    return { D, n: q, C, y1: P0[1] + 30, y2: P3[1] - 60 }
}
/**
 * Árvore de luz (missão, visão, valores e rede)
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ArvoreLuz(props: Props) {
    const { visao = VI, missao = MI, valores = VA, tituloRede = "Nossa rede", textoRede = "Cada ícone abre o Instagram.", rede = REDE, cor = "#F4EFE3", brilho = "#FFDF8E", style } = props
    const raiz = React.useRef<HTMLDivElement>(null), fundo = React.useRef<HTMLDivElement>(null), foco = React.useRef(-1), parte = React.useRef(-1), estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    const [larg, setLarg] = React.useState(1200), m = larg < 760
    React.useLayoutEffect(() => { const r = raiz.current; if (!r) return; const f = () => setLarg(r.clientWidth || 1200); f(); const o = new ResizeObserver(f); o.observe(r); return () => o.disconnect() }, [])
    React.useEffect(() => {
        const R = raiz.current, F = fundo.current; if (!R || !F) return
        // quem pede menos movimento no aparelho vê a mesma árvore, mas só com brilho: nada voa nem balança
        const calmo = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        const bola = (a: string, b: string, c: string) => { const l = document.createElement("canvas"); l.width = l.height = 32; const g = l.getContext("2d")!, d = g.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, a); d.addColorStop(0.2, b); d.addColorStop(0.46, c); d.addColorStop(1, "rgba(255,190,80,0)"); g.fillStyle = d; g.fillRect(0, 0, 32, 32); return l }
        const LUZ = [bola("#FFFBE8", brilho, "rgba(255,190,84,.26)"), bola("#FBFFE0", "#DDE58A", "rgba(178,200,96,.24)")]
        let A: any = null, telas: { c: HTMLCanvasElement; x: CanvasRenderingContext2D; y: number; h: number; a: number; b: number }[] = [], aceso = new Float32Array(0), frente = -1e4, dpr = 1, W = 0, H = 0, raf = 0, ant = 0, t = 0, vis = false, vivo = true, mx = -1e4, my = -1e4, gx = -1e4, gy = -1e4
        const fc = new Float32Array(24).fill(0), fp = [0, 0, 0]; let algum = 0
        const monta = () => {
            const b = R.getBoundingClientRect(); if (!b.width || !b.height) return; const k = R.offsetWidth / b.width || 1 // no editor do Framer o bloco aparece reduzido
            W = R.offsetWidth; H = R.offsetHeight; const q = (e: Element) => { const z = e.getBoundingClientRect(); return { left: (z.left - b.left) * k, right: (z.right - b.left) * k, top: (z.top - b.top) * k, bottom: (z.bottom - b.top) * k, width: z.width * k, height: z.height * k } }
            const tx = Array.from(R.querySelectorAll("[data-parte]")).map((e) => Object.assign(q(e), { palavra: q(e.querySelector("[data-palavra]")!), sub: q(e.querySelector("[data-sub]")!).right })) as any[], nos = Array.from(R.querySelectorAll("[data-no]")).map((e) => { const z = q(e); return { x: (z.left + z.right) / 2, y: (z.top + z.bottom) / 2, r: z.width / 2 } })
            A = plantar(W, H, W < 760, tx, nos); const velho = aceso; aceso = new Float32Array(A.n); if (velho.length || estatico) for (let i = 0; i < A.n; i++) aceso[i] = estatico || A.D[i * A.C + 1] < frente ? 1 : 0
            F.textContent = ""; dpr = Math.min(window.devicePixelRatio || 1, 1.5); telas = []; const hh = H + 40
            for (let y = 0; y < hh; y += FOLHA) { const c = document.createElement("canvas"), h = Math.min(FOLHA, hh - y); c.width = Math.round(W * dpr); c.height = Math.round(h * dpr); c.style.cssText = `position:absolute;left:0;top:${y}px;width:${W}px;height:${h}px;display:block`; F.appendChild(c); const busca = (v: number) => { let a = 0, z = A.n; while (a < z) { const g = (a + z) >> 1; if (A.D[g * A.C + 1] < v) a = g + 1; else z = g } return a }; telas.push({ c, x: c.getContext("2d")!, y, h, a: busca(y - 60), b: busca(y + h + 60) }) }
            if (estatico) telas.forEach((z) => pinta(z, 0))
        }
        const pinta = (z: any, dt: number) => {
            const { D, C } = A, g = z.x as CanvasRenderingContext2D; g.setTransform(dpr, 0, 0, dpr, 0, -z.y * dpr); g.clearRect(0, z.y, W, z.h); g.globalCompositeOperation = "lighter"
            for (let i = z.a; i < z.b; i++) {
                const o = i * C, y0 = D[o + 1], f0 = D[o + 3]; let l = aceso[i]; if (l < 1 && y0 < frente && y0 >= z.y && y0 < z.y + z.h) { l = Math.min(1, l + dt * (1.5 + (i % 7) * 0.14)); aceso[i] = l } if (l <= 0 || f0 < 0.02) continue
                const fa = D[o + 7], s = D[o + 5], gr = D[o + 8], e = calmo ? 0 : 1 - suave(l), vento = calmo ? 0 : s < 0 ? 2.6 : s < 120 ? 1.5 : 0.35; let x = D[o] + Math.sin(t * 0.7 + fa + y0 * 0.01) * vento + Math.cos(fa * 5) * e * 90, y = y0 + Math.cos(t * 0.6 + fa * 2) * vento * 0.6 + Math.sin(fa * 5) * e * 70, a = f0 * l * (0.78 + 0.22 * Math.sin(t * (1 + (i % 5) * 0.28) + fa * 3)), tam = D[o + 2] * (1 + e * 0.8)
                const pu = (((s - t * 150 + D[o + 4] * 137) % 980) + 980) % 980; if (s >= 0 && pu < 70) { const q = 1 - pu / 70; a += 0.62 * q * l * lim(f0 * 3); tam *= 1 + q * 0.75 } // seiva de luz descendo
                const dx = x - gx, dy = y - gy, d2 = dx * dx + dy * dy; if (d2 < 12100) { const d = Math.sqrt(d2) || 1, q = 1 - d / 110, w = q * q; if (!calmo) { x += (dx / d) * w * 24; y += (dy / d) * w * 24 } a += w * 0.4 * lim(f0 * 3); tam *= 1 + w * 0.5 }
                if (algum > 0.01) { const q = gr >= 0 ? fc[gr] : 0, reg = y0 < A.y1 ? 0 : y0 < A.y2 ? 1 : 2, u = Math.max(q, fp[reg]); a *= mix(1, u > 0 ? 1 + 0.55 * u : 0.5, algum); if (u > 0) tam *= 1 + 0.22 * u }
                if (a < 0.02) continue; const r = tam * 2.1; g.globalAlpha = a > 1 ? 1 : a; g.drawImage(LUZ[D[o + 6]], x - r, y - r, r * 2, r * 2)
            } g.globalAlpha = 1
        }
        const laco = (agora: number) => {
            raf = 0; const dt = Math.min(0.05, (agora - ant) / 1000 || 0.016); ant = agora; t += dt; if (A) {
                const b = R.getBoundingClientRect(), V = window.innerHeight, alvo = V * 0.93 - b.top; if (alvo > frente) frente = frente < -9e3 ? Math.min(0, alvo) : Math.min(alvo, frente + Math.max(900, (alvo - frente) * 4) * dt); const i = 1 - Math.exp(-12 * dt); gx += (mx - gx) * (gx < -9e3 ? 1 : i); gy += (my - b.top - gy) * (gy < -9e3 ? 1 : i)
                for (let k = 0; k < fc.length; k++) fc[k] += ((foco.current === k ? 1 : 0) - fc[k]) * i * 0.6; for (let k = 0; k < 3; k++) fp[k] += ((parte.current === k ? 1 : 0) - fp[k]) * i * 0.6; algum += ((foco.current >= 0 || parte.current >= 0 ? 1 : 0) - algum) * i * 0.5
                telas.forEach((z) => { const y = b.top + z.y; if (y < V + 30 && y + z.h > -30) pinta(z, dt) })
                R.querySelectorAll<HTMLElement>("[data-surge]").forEach((e) => { if (e.dataset.surge !== "1" && e.getBoundingClientRect().top < V * 0.86) { e.dataset.surge = "1"; e.style.opacity = "1"; e.style.transform = "none" } })
            } if (vis && vivo) raf = requestAnimationFrame(laco)
        }
        const pede = () => { if (!raf && vis && vivo && !estatico) { ant = performance.now(); raf = requestAnimationFrame(laco) } }
        const mv = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; mx = e.clientX - R.getBoundingClientRect().left; my = e.clientY }
        const ro = new ResizeObserver(() => { if (vivo) { monta(); pede() } }); ro.observe(R); (document as any).fonts?.ready?.then(() => vivo && monta()); const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; pede() }, { rootMargin: "10% 0px" }); io.observe(R); window.addEventListener("pointermove", mv, { passive: true })
        return () => { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", mv) }
    }, [estatico, brilho, visao, missao, valores, rede, tituloRede, textoRede, m])
    const some: React.CSSProperties = estatico ? {} : { opacity: 0, transform: "translate3d(0,18px,0)", transition: "opacity .8s ease, transform .9s cubic-bezier(.2,.8,.2,1)" }
    const bloco = (p: Parte, i: number, css: React.CSSProperties) => (
        <article data-parte="" onPointerEnter={() => (parte.current = i)} onPointerLeave={() => (parte.current = -1)} style={{ position: "relative", boxSizing: "border-box", ...css }}>
            <div data-surge="" style={some}>
                <h3 style={{ margin: 0, font: `500 ${m ? 54 : "clamp(64px,6.6vw,104px)"}${m ? "px" : ""}/1 ${SERIF}`, letterSpacing: "-.02em", color: cor }}><span data-palavra="" style={{ display: "inline-block" }}>{p?.nome}</span></h3>
                <p style={{ margin: `${m ? 26 : 34}px 0 0`, font: `600 ${m ? 25 : 31}px/1.2 ${SERIF}`, color: brilho }}><span data-sub="">{p?.titulo}</span></p>
                <p style={{ margin: "12px 0 0", font: `400 ${m ? 17 : 19}px/1.6 ${SANS}`, color: cor, maxWidth: 430 }}>{p?.texto}</p>
            </div>
        </article>
    )
    const raio = m ? 76 : lim(larg * 0.1, 104, 140)
    return (
        <div ref={raiz} className="lada-ar" style={{ position: "relative", width: "100%", boxSizing: "border-box", ...style }}>
            <style>{`.lada-ar a{text-decoration:none;outline:none}.lada-ar .ic{transition:transform .5s cubic-bezier(.2,.8,.2,1),filter .4s}.lada-ar a:hover .ic,.lada-ar a:focus-visible .ic{transform:scale(1.12);filter:drop-shadow(0 0 9px rgba(255,214,120,.85))}.lada-ar .ar{background-size:0 1px;background-image:linear-gradient(currentColor,currentColor);background-repeat:no-repeat;background-position:0 100%;transition:background-size .5s}.lada-ar a:hover .ar,.lada-ar a:focus-visible .ar{background-size:100% 1px}.lada-ar a:focus-visible [data-no]{outline:2px solid #E3C78F;outline-offset:8px}`}</style>
            <div ref={fundo} aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
            <div style={{ position: "relative", paddingTop: m ? lim(larg * 0.5, 300, 400) : 120, paddingRight: m ? 98 : 0 }}>
                {bloco(visao, 0, m ? {} : { width: "38%", minHeight: 500 })}
                {bloco(missao, 1, m ? { marginTop: 88 } : { width: "32%", marginLeft: "68%", marginTop: 20 })}
                {bloco(valores, 2, m ? { marginTop: 88 } : { width: "38%", marginTop: 40 })}
            </div>
            <section style={{ position: "relative", display: m ? "block" : "grid", gridTemplateColumns: "minmax(0,30%) minmax(0,1fr)", alignItems: "center", gap: 24, marginTop: m ? 96 : 150 }}>
                <div data-surge="" style={{ ...some, paddingRight: m ? 98 : 0 }}><h3 style={{ margin: 0, font: `500 ${m ? 42 : 60}px/1.04 ${SERIF}`, letterSpacing: "-.015em", color: cor }}>{tituloRede}</h3>{textoRede && <p style={{ margin: "14px 0 0", font: `400 ${m ? 17 : 19}px/1.6 ${SANS}`, color: cor, maxWidth: 330 }}>{textoRede}</p>}</div>
                <ul style={{ listStyle: "none", margin: m ? "44px 0 0" : 0, padding: 0, display: "grid", gridTemplateColumns: m ? "1fr" : `repeat(${Math.max(1, rede.length)},minmax(0,1fr))`, gap: m ? 40 : 20 }}>
                    {rede.map((q, i) => {
                        const arte = <><span data-no="" style={{ flex: "none", display: "grid", placeItems: "center", width: raio, height: raio, borderRadius: "50%", margin: m ? "0 14px 0 0" : "0 auto 26px" }}><svg className="ic" aria-hidden viewBox="0 0 64 64" width={raio * 0.56} height={raio * 0.56} fill="none" stroke={brilho} strokeWidth={m ? 2.3 : 2} strokeLinecap="round" strokeDasharray="0 3.300" style={{ filter: "drop-shadow(0 0 5px rgba(255,206,110,.5))", overflow: "visible" }}>{DESENHO[q.icone] || DESENHO.folha}</svg></span>
                            <span style={{ display: "block", textAlign: m ? "left" : "center" }}><span style={{ display: "block", font: `600 ${m ? 26 : 30}px/1.15 ${SERIF}`, color: cor }}>{q.nome}</span><span className="ar" style={{ display: "inline-block", marginTop: 6, paddingBottom: 2, font: `400 ${m ? 16 : 17}px/1.5 ${SANS}`, color: brilho }}>{q.perfil}</span></span></>
                        const css: React.CSSProperties = { display: "flex", flexDirection: m ? "row-reverse" : "column", alignItems: "center", justifyContent: m ? "space-between" : "flex-start", color: cor, cursor: q.link ? "pointer" : "default", minHeight: 48 }, ev = { onPointerEnter: () => { foco.current = i }, onPointerLeave: () => { foco.current = -1 }, onFocus: () => { foco.current = i }, onBlur: () => { foco.current = -1 } }
                        return <li key={i}>{q.link ? <a href={q.link} target="_blank" rel="noopener" aria-label={`${q.nome} no Instagram, ${q.perfil} (abre em outra aba)`} style={css} {...ev}>{arte}</a> : <div style={css} {...ev}>{arte}</div>}</li>
                    })}
                </ul>
            </section>
        </div>
    )
}
ArvoreLuz.displayName = "Árvore de luz"
const controle = (title: string, d: Parte): any => ({ type: ControlType.Object, title, controls: { nome: { type: ControlType.String, title: "Nome", defaultValue: d.nome }, titulo: { type: ControlType.String, title: "Título", defaultValue: d.titulo }, texto: { type: ControlType.String, title: "Texto", displayTextArea: true, defaultValue: d.texto } } })
addPropertyControls(ArvoreLuz, {
    visao: controle("Visão (copa)", VI), missao: controle("Missão (tronco)", MI), valores: controle("Valores (raízes)", VA),
    tituloRede: { type: ControlType.String, title: "Título da rede", defaultValue: "Nossa rede" }, textoRede: { type: ControlType.String, title: "Texto da rede", displayTextArea: true, defaultValue: "Cada ícone abre o Instagram." },
    rede: { type: ControlType.Array, title: "Perfis", maxCount: 5, defaultValue: REDE, control: { type: ControlType.Object, controls: { nome: { type: ControlType.String, title: "Nome" }, perfil: { type: ControlType.String, title: "@" }, link: { type: ControlType.Link, title: "Instagram" }, icone: { type: ControlType.Enum, title: "Ícone", options: ["faculdade", "folha", "clima", "liga"], optionTitles: ["Faculdade", "Folha", "Clima", "Árvore"], defaultValue: "folha" } } } } as any,
    cor: { type: ControlType.Color, title: "Texto", defaultValue: "#F4EFE3" }, brilho: { type: ControlType.Color, title: "Brilho", defaultValue: "#FFDF8E" },
})
