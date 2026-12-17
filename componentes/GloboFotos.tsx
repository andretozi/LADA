// Globo de fotos: a esfera é feita só das fotos. Ao rolar, elas chegam voando e montam o globo, que gira e se aproxima.
// Arraste para girar (com inércia), clique para abrir, ou veja tudo em mural. No fim, as fotos se desfazem em vagalumes que descem até os anéis do calendário.
import * as React from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js"
interface Foto { image?: { src?: string; srcSet?: string; alt?: string }; album: string; date: string; caption: string; credit: string }
interface Props { photos: Foto[]; titulo: string; dica: string; spin: number; scroll: number; style?: React.CSSProperties }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const ease = (t: number) => t * t * (3 - 2 * t)
const sai = (t: number) => 1 - Math.pow(1 - t, 3)
const acaso = (i: number, k = 0) => { const t = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return t - Math.floor(t) }
const menor = (src: string, w: number) => (src.includes("framerusercontent.com") ? `${src.split("?")[0]}?scale-down-to=${w}` : src)

const VS = `uniform vec2 S;uniform float R,C;varying vec2 u;varying float f;void main(){u=uv;vec2 a=position.xy*S/R;vec3 c=vec3(R*sin(a.x)*cos(a.y),R*sin(a.y),R*cos(a.x)*cos(a.y)-R);vec3 p=mix(vec3(position.xy*S,0.),c,C);vec4 m=modelViewMatrix*vec4(p,1.);f=m.z;gl_Position=projectionMatrix*m;}`
const FS = `precision highp float;uniform sampler2D T;uniform vec2 S,I;uniform float A,H,D,G,L;varying vec2 u;varying float f;
void main(){vec2 q=(u-.5)*S;float r=min(S.x,S.y)*.07;vec2 d=abs(q)-S*.5+r;float l=length(max(d,0.))+min(max(d.x,d.y),0.)-r;float w=fwidth(l);float al=1.-smoothstep(-w,w*.5,l);if(al*A<.01)discard;
vec2 k=u;if(!gl_FrontFacing)k.x=1.-k.x;float a=S.x/S.y,b=I.x/I.y;vec2 e=a>b?vec2(1.,b/a):vec2(a/b,1.);e/=1.+H*.09;vec3 c=texture2D(T,(k-.5)*e+.5).rgb;
float at=gl_FrontFacing?1.:.0;float pr=clamp((-f-D)/(G),0.,1.);c*=mix(1.04,.6,pr);if(at<.5)c=mix(c*.3,vec3(.05,.11,.08),.45);c+=H*.07;
if(L>0.){vec2 m=k*vec2(a,1.)*26.;m.x+=mod(floor(m.y),2.)*.5;vec2 j=floor(m);float n=fract(sin(dot(j,vec2(12.9898,78.233)))*43758.5453),z=clamp(L*1.7-n*.7,0.,1.),e=length(fract(m)-.5),q=.76*pow(1.-z,.8);if(e>q||z>.985)discard;float br=smoothstep(.12,.62,z);vec3 o=mix(vec3(1.,.78,.36),vec3(1.,.95,.74),smoothstep(.3,0.,e/max(q,.001)*.5));c=mix(c,o*(at<.5?.75:1.1),br);}
gl_FragColor=vec4(c,al*A);}`

type Peca = { m: any; foto: number; unica: boolean; pos: any; quat: any; esp: any; eq: any; at: number; w: number; h: number; hov: number; ord: number; mural: number }
function criar(T: any, cv: HTMLCanvasElement, fotos: Foto[], cfg: any) {
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); r.setClearColor(0, 0)
    const cena = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 1, 60), glo = new T.Group(); cena.add(glo)
    const R = 2.6, geo = new T.PlaneGeometry(1, 1, 12, 12)
    const vazio = new T.DataTexture(new Uint8Array([44, 73, 52, 255]), 1, 1); vazio.needsUpdate = true
    const tex = fotos.map((f) => ({ t: vazio, i: [4, 3], ok: false }))
    let prontas = 0; const carrega = new T.TextureLoader(); carrega.setCrossOrigin("anonymous")
    const linhas = [0, 20, -20, 40, -40, 60, -60, 79, -79], P: Peca[] = []
    const eu = new T.Euler(), z = new T.Vector3(0, 0, 1), o = new T.Object3D()
    const n = Math.max(1, fotos.length); let k = 0
    // passo sem divisor comum com o total: vizinhas nunca repetem a mesma foto
    const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a); let passo = Math.max(1, Math.round(n * 0.382)); while (n > 2 && (mdc(passo, n) !== 1 || passo === 1)) passo++
    linhas.forEach((la, l) => {
        const c = Math.cos((la * Math.PI) / 180), q = Math.max(3, Math.round(16 * c)), hh = R * ((Math.abs(la) > 70 ? 16 : 20) * Math.PI / 180) * 0.93, ww = ((2 * Math.PI * R * c) / q) * 0.94
        let prim = -1, antes = -1
        for (let i = 0; i < q; i++) {
            const lo = ((i + (l % 2) * 0.5) / q) * Math.PI * 2, a = (la * Math.PI) / 180, d = new T.Vector3(Math.sin(lo) * Math.cos(a), Math.sin(a), Math.cos(lo) * Math.cos(a))
            let foto = (i * passo + l * Math.max(1, Math.round(n * 0.27))) % n; for (let z = 0; z < n && n > 2 && (foto === antes || (i === q - 1 && foto === prim)); z++) foto = (foto + 1) % n
            if (!i) prim = foto; antes = foto; const mt = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, side: T.DoubleSide, depthWrite: true, uniforms: { T: { value: vazio }, S: { value: new T.Vector2(ww, hh) }, I: { value: new T.Vector2(4, 3) }, R: { value: R }, C: { value: 1 }, A: { value: 0 }, H: { value: 0 }, D: { value: 6 }, G: { value: 6 }, L: { value: 0 } } })
            const m = new T.Mesh(geo, mt); m.frustumCulled = false; o.position.copy(d).multiplyScalar(R); o.rotation.set(-a, lo, 0, "YXZ")
            const ang = acaso(k, 1) * Math.PI * 2, rai = 5 + acaso(k, 2) * 6, esp = new T.Vector3(Math.cos(ang) * rai, (acaso(k, 3) - 0.5) * 9, -4 + acaso(k, 4) * 8)
            P.push({ m, foto, unica: false, pos: o.position.clone(), quat: o.quaternion.clone(), esp, eq: new T.Quaternion().setFromEuler(eu.set((acaso(k, 5) - 0.5) * 3, (acaso(k, 6) - 0.5) * 4, (acaso(k, 7) - 0.5) * 2)), at: acaso(k, 8) * 0.45, w: ww, h: hh, hov: 0, ord: -1, mural: -1 })
            glo.add(m); m.userData.i = P.length - 1; k++
        }
    })
    // cada foto tem uma peça "titular", usada no mural
    fotos.forEach((_, i) => { const c = P.filter((p) => p.foto === i).sort((a, b) => Math.abs(a.pos.y) - Math.abs(b.pos.y))[0]; if (c) { c.unica = true; c.ord = i } else { const l = P.filter((p) => !p.unica && P.filter((x) => x.foto === p.foto).length > 1)[0]; if (l) { l.foto = i; l.unica = true; l.ord = i } } })
    fotos.forEach((f, i) => { const s = f.image?.src; if (!s) return; carrega.load(menor(s, 512), (t: any) => { t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); tex[i] = { t, i: [t.image.width, t.image.height], ok: true }; P.forEach((p) => { if (p.foto === i) { p.m.material.uniforms.T.value = t; p.m.material.uniforms.I.value.set(t.image.width, t.image.height) } }); prontas++; st.suja = true; cfg.aoCarregar?.(prontas) }) })
    const st: any = { W: 1, H: 1, p: 0, ps: 0, vx: 0, vy: 0, ry: -0.5, rx: 0.12, arr: false, mural: 0, muralAlvo: 0, mp: 0, mpv: 0, mx: 0, my: 0, hov: -1, t: 0, dist: 12, sol: 0, suja: true, cols: 4, mh: 0 }
    const ray = new T.Raycaster(), v2 = new T.Vector2(), vA = new T.Vector3(), qA = new T.Quaternion(), qB = new T.Quaternion(), inv = new T.Quaternion(), vB = new T.Vector3(), eixoY = new T.Vector3(0, 1, 0)
    function resize(W: number, H: number) { st.W = W; st.H = H; r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); st.cols = W < 700 ? 3 : W < 1100 ? 5 : fotos.length > 24 ? 7 : 6; st.suja = true }
    function quadro(dt: number) {
        st.t += dt; st.ps += (st.p - st.ps) * (1 - Math.exp(-9 * dt)); st.mural += (st.muralAlvo - st.mural) * (1 - Math.exp(-5.5 * dt)); if (Math.abs(st.muralAlvo - st.mural) < 0.0008) st.mural = st.muralAlvo
        const p = st.ps, mu = ease(clamp(st.mural, 0, 1)), cel = st.W < 700
        // três tempos da rolagem: chegar, girar, mergulhar
        const monta = clamp(p / 0.24, 0, 1), giro = clamp((p - 0.2) / 0.8, 0, 1), perto = ease(clamp((p - 0.5) / 0.3, 0, 1)), sol = (st.sol = clamp((p - 0.76) / 0.24, 0, 1))
        if (!st.arr) { st.ry += (st.vx + cfg.spin * 0.11 * (1 - mu)) * dt; st.rx += st.vy * dt; st.vx *= Math.exp(-2.1 * dt); st.vy *= Math.exp(-2.6 * dt); st.rx += (0.12 - st.rx) * (1 - Math.exp(-0.5 * dt)); st.mpv *= Math.exp(-3 * dt); st.mp += st.mpv * dt }
        st.rx = clamp(st.rx, -1.15, 1.15)
        const gy = st.ry + giro * 2.6 * cfg.scroll, gx = st.rx + (giro - 0.5) * 0.35 * cfg.scroll
        const alt = cel ? st.W / st.H : 1, base = cel ? 16.4 / Math.max(0.62, alt * 1.25) * 0.82 : 11.6 * Math.max(1, (1.04 * st.H) / st.W)
        const d = T.MathUtils.lerp(T.MathUtils.lerp(base + (1 - sai(monta)) * 5, base * 0.66, perto), 11.2, mu); st.dist = d
        const sobe = cel ? -0.07 * Math.tan((cam.fov * Math.PI) / 360) * d * (1 - mu) * (1 - perto) : 0
        cam.position.set(0, sobe, d); cam.lookAt(0, sobe, 0)
        glo.rotation.set(gx * (1 - mu) , gy, 0); glo.updateMatrixWorld(); inv.copy(glo.quaternion).invert()
        // medidas do mural
        const vh = 2 * Math.tan((cam.fov * Math.PI) / 360) * 11.2, vw = vh * cam.aspect, cols = st.cols, gap = vw * 0.012, cw = (vw * (cel ? 0.92 : 0.78) - gap * (cols - 1)) / cols, chh = cw * 0.74, lin = Math.ceil(fotos.length / cols), tot = lin * (chh + gap); st.mh = Math.max(0, tot - vh * 0.72); st.esc = vh / st.H
        if (st.muralAlvo) { st.mp = clamp(st.mp, 0, st.mh) } else st.mp *= Math.exp(-4 * dt)
        P.forEach((q, i) => {
            const u = q.m.material.uniforms, c = sai(clamp((monta - q.at) / 0.55, 0, 1))
            vA.copy(q.esp).lerp(q.pos, c); qA.copy(q.eq).slerp(q.quat, c); let a = clamp((monta - q.at) / 0.22, 0, 1), w = q.w, h = q.h, cur = c
            if (mu > 0.001) {
                if (q.ord >= 0) { const co = q.ord % cols, li = Math.floor(q.ord / cols); vB.set((co - (cols - 1) / 2) * (cw + gap), vh * 0.3 - li * (chh + gap) + st.mp, 0).applyQuaternion(inv); vA.lerp(vB, mu); qB.copy(inv); qA.slerp(qB, mu); w = T.MathUtils.lerp(q.w, cw, mu); h = T.MathUtils.lerp(q.h, chh, mu); cur = c * (1 - mu); a = Math.max(a, mu) }
                else { a *= 1 - clamp(mu * 2.2, 0, 1); vA.multiplyScalar(1 + mu * 0.8) }
            }
            const des = (q as any).des = sol > 0 ? clamp((sol - q.at * 1.15) / 0.46, 0, 1) : 0
            if (des > 0) { const z = des * des; vA.multiplyScalar(1 + z * 0.3); vA.applyAxisAngle(eixoY, z * (0.35 + q.at)); qB.setFromEuler(eu.set((acaso(i, 5) - 0.5) * 2.4 * z, (acaso(i, 6) - 0.5) * 2.8 * z, (acaso(i, 7) - 0.5) * 1.6 * z)); qA.multiply(qB); cur *= 1 - z * 0.6 }
            u.L.value = des; q.hov += ((st.hov === i ? 1 : 0) - q.hov) * (1 - Math.exp(-10 * dt))
            if (q.hov > 0.002 && mu < 0.5) vA.multiplyScalar(1 + q.hov * 0.05)
            q.m.position.copy(vA); q.m.quaternion.copy(qA); u.S.value.set(w, h); u.C.value = cur; u.A.value = a; u.H.value = q.hov; u.D.value = d - R * (1 - mu); u.G.value = R * 1.5; q.m.visible = a > 0.01
        })
        r.render(cena, cam)
    }
    function acerta(x: number, y: number) {
        v2.set((x / st.W) * 2 - 1, -(y / st.H) * 2 + 1); ray.setFromCamera(v2, cam)
        // interseção com a esfera (globo) ou com o plano (mural): mais estável que testar malhas curvadas no shader
        let melhor = -1, md = 1e9; const s = new T.Vector3(), hw = new T.Vector3()
        if (st.mural < 0.5) { const E = new T.Sphere(new T.Vector3(), R); if (!ray.ray.intersectSphere(E, hw)) return -1 } else { if (!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), 0), hw)) return -1 }
        P.forEach((q, i) => { if (!q.m.visible || (q as any).des > 0.35 || (st.mural > 0.5 && q.ord < 0)) return; s.copy(hw); q.m.worldToLocal(s); const u = q.m.material.uniforms.S.value; const ax = st.mural < 0.5 ? Math.atan2(s.x, s.z + R) * R : s.x, ay = st.mural < 0.5 ? Math.asin(clamp(s.y / R, -1, 1)) * R : s.y; if (Math.abs(ax) < u.x / 2 && Math.abs(ay) < u.y / 2 && Math.abs(s.z) < R) { const dd = Math.hypot(ax, ay); if (dd < md) { md = dd; melhor = i } } })
        return melhor
    }
    function caixa(i: number) { const q = P[i], u = q.m.material.uniforms.S.value; const a = new T.Vector3(); q.m.getWorldPosition(a); const b = a.clone().project(cam), px = st.H / (2 * Math.tan((cam.fov * Math.PI) / 360) * Math.max(1, cam.position.z - a.z)); return { x: ((b.x + 1) / 2) * st.W, y: ((1 - b.y) / 2) * st.H, w: u.x * px, h: u.y * px } }
    return { st, P, resize, quadro, acerta, caixa, dispose: () => { P.forEach((p) => p.m.material.dispose()); tex.forEach((t) => t.ok && t.t.dispose()); geo.dispose(); r.dispose() } }
}

/** Os vagalumes que saem das fotos: uma folha fixa por cima da página, só enquanto a passagem para o calendário acontece. */
function enxame(G: any, pl: HTMLElement) {
    const cv = document.createElement("canvas"), x = cv.getContext("2d")!, cel = window.innerWidth < 760, n = cel ? 700 : 1900; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;display:none"; document.body.appendChild(cv)
    const luz = document.createElement("canvas"); luz.width = luz.height = 32; { const g = luz.getContext("2d")!, d = g.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, "#FFFBE6"); d.addColorStop(0.2, "#FFDF8E"); d.addColorStop(0.48, "rgba(255,190,84,.28)"); d.addColorStop(1, "rgba(255,170,60,0)"); g.fillStyle = d; g.fillRect(0, 0, 32, 32) }
    const pt = Array.from({ length: n }, (_, i) => ({ p: i % G.P.length, u: acaso(i, 11) - 0.5, v: acaso(i, 12) - 0.5, sai: 0.12 + acaso(i, 13) * 0.62, dura: 0.5 + acaso(i, 14) * 0.34, anel: Math.sqrt(acaso(i, 15)), ang: acaso(i, 16) * 6.283, cur: (acaso(i, 17) - 0.5) * 2, fa: acaso(i, 18) * 6.283, tam: 2.2 + Math.pow(acaso(i, 19), 2.2) * 5.4 }))
    let on = false, alvo: HTMLCanvasElement | null = null, W = 0, H = 0
    /** q: 0 a 1 enquanto o globo está preso na tela; 1 a 2 enquanto ele sai e o calendário entra */
    const quadro = (q: number, t: number, resta: number) => {
        if (q <= 0.02 || q >= 1.995) { if (on) { on = false; cv.style.display = "none" } return }
        if (!on) { on = true; cv.style.display = "block"; alvo = document.querySelector<HTMLCanvasElement>("[data-aneis]") }
        const d = Math.min(1.25, window.devicePixelRatio || 1); if (W !== window.innerWidth || H !== window.innerHeight || !cv.width) { W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d) }
        x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter"
        const b = pl.getBoundingClientRect(), cx = G.P.map((_: any, i: number) => G.caixa(i)); let ax = W / 2, ay = H * 1.6, ar = H * 0.4
        if (alvo) { const z = alvo.getBoundingClientRect(), m = z.width < 760; ax = z.left + z.width * (m ? 0.5 : 0.565); ay = z.top + (m ? z.width * 0.47 : z.height * 0.5); ar = m ? z.width * 0.54 : Math.min(z.width * 0.48, z.height * 0.57); ar *= 0.84; ay -= resta * 0.88 } // o anel de luz espera na tela, e o disco de verdade sobe até ele
        for (const o of pt) {
            const c = cx[o.p], e = clamp((q - o.sai) / (1.02 * o.dura), 0, 1); if (e <= 0) continue; const k = ease(e), raio = (0.12 + 0.88 * Math.round(o.anel * 11) / 11) * ar, g = o.ang + t * 0.09 + (1 - k) * 1.2
            const x0 = b.left + c.x + o.u * c.w * (1 + e * 2), y0 = b.top + c.y + o.v * c.h * (1 + e * 2), x1 = ax + Math.cos(g) * raio, y1 = ay + Math.sin(g) * raio, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, s = Math.sin(k * Math.PI) * o.cur * Math.min(190, l * 0.3), w = (1 - k * 0.8) * 9
            const X = x0 + dx * k - (dy / l) * s + Math.sin(t * 1.5 + o.fa) * w, Y = y0 + dy * k + (dx / l) * s + Math.cos(t * 1.25 + o.fa * 2) * w; if (X < -20 || Y < -20 || X > W + 20 || Y > H + 20) continue
            const a = clamp(e * 9, 0, 1) * (0.7 + 0.3 * Math.sin(t * 3 + o.fa * 3)) * (1 - ease(clamp((q - 1.74) / 0.25, 0, 1))), r = o.tam * (1.25 - 0.45 * k); x.globalAlpha = a; x.drawImage(luz, X - r, Y - r, r * 2, r * 2)
        } x.globalAlpha = 1
    }
    return { quadro, apaga: () => { on = false; cv.style.display = "none" }, dispose: () => cv.remove() }
}

function Visor({ fotos, ini, de, sair }: { fotos: Foto[]; ini: number; de: { x: number; y: number; w: number; h: number }; sair: () => void }) {
    const [i, setI] = React.useState(ini), [on, setOn] = React.useState(false), cx = React.useRef<HTMLDivElement>(null), bt = React.useRef<HTMLButtonElement>(null), x0 = React.useRef<number | null>(null)
    const f = fotos[i], fecha = () => { setOn(false); setTimeout(sair, 420) }, vai = (d: number) => setI((v) => (v + d + fotos.length) % fotos.length)
    React.useEffect(() => { const foco = document.activeElement as HTMLElement | null, o = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"; const a = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); const t = setTimeout(() => bt.current?.focus({ preventScroll: true }), 60); return () => { cancelAnimationFrame(a); clearTimeout(t); document.documentElement.style.overflow = o; foco?.focus?.({ preventScroll: true }) } }, [])
    React.useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") fecha(); if (e.key === "ArrowRight") vai(1); if (e.key === "ArrowLeft") vai(-1); if (e.key === "Tab" && cx.current) { const b = [...cx.current.querySelectorAll<HTMLElement>("button")], n = b.indexOf(document.activeElement as any); if (e.shiftKey && n <= 0) { e.preventDefault(); b[b.length - 1].focus() } else if (!e.shiftKey && n === b.length - 1) { e.preventDefault(); b[0].focus() } } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k) })
    const cel = window.innerWidth < 760, dx = de.x - window.innerWidth / 2, dy = de.y - window.innerHeight / 2
    const b: React.CSSProperties = { font: `500 16px ${SANS}`, minHeight: 46, padding: "0 20px", borderRadius: 24, border: "1px solid rgba(244,239,227,.38)", background: "rgba(12,29,20,.5)", color: "#F4EFE3", cursor: "pointer" }
    return (
        <div ref={cx} role="dialog" aria-modal="true" aria-label="Foto ampliada" className="lada-vi" style={{ position: "fixed", inset: 0, zIndex: 90, display: "grid", gridTemplateRows: "1fr auto", color: "#F4EFE3" }} onPointerDown={(e) => { x0.current = e.clientX }} onPointerUp={(e) => { if (x0.current !== null && Math.abs(e.clientX - x0.current) > 60) vai(e.clientX < x0.current ? 1 : -1); x0.current = null }}>
            <style>{`.lada-vi button:focus-visible,.lada-gl button:focus-visible,.lada-gl [tabindex]:focus-visible{outline:2px solid #E3C78F;outline-offset:3px}.lada-vi button:hover{background:rgba(12,29,20,.9)!important}`}</style>
            <div onClick={fecha} style={{ position: "absolute", inset: 0, background: "rgba(5,12,8,.88)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)", opacity: on ? 1 : 0, transition: "opacity .4s" }} />
            <div onClick={(e) => e.target === e.currentTarget && fecha()} style={{ position: "relative", display: "grid", placeItems: "center", minHeight: 0, padding: cel ? "76px 14px 8px" : "64px 90px 12px" }}>
                {f.image?.src && <img key={i} src={menor(f.image.src, 2048)} alt={f.image.alt || f.caption} draggable={false} style={{ maxWidth: "100%", maxHeight: "100%", minHeight: 0, objectFit: "contain", borderRadius: 6, boxShadow: "0 40px 90px rgba(0,0,0,.6)", transform: on ? "none" : i === ini ? `translate(${dx}px,${dy}px) scale(${Math.max(0.08, de.w / (window.innerWidth * 0.6))})` : "scale(.97)", opacity: on ? 1 : i === ini ? 0.4 : 0, transition: "transform .5s cubic-bezier(.2,.8,.2,1),opacity .35s" }} />}
            </div>
            <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", justifyContent: "space-between", padding: cel ? "10px 16px 22px" : "12px 40px 30px", opacity: on ? 1 : 0, transition: "opacity .35s .1s" }}>
                <div aria-live="polite"><div style={{ font: `600 ${cel ? 24 : 30}px/1.1 ${SERIF}` }}>{f.album}</div><div style={{ font: `400 16px/1.5 ${SANS}`, color: "rgba(244,239,227,.82)" }}>{[f.caption, f.date].filter(Boolean).join(", ")}{f.credit ? `. Foto: ${f.credit}` : ""}</div></div>
                <div style={{ display: "flex", gap: 10, alignItems: "center", font: `500 16px ${SANS}` }}><button type="button" style={b} onClick={() => vai(-1)}>Anterior</button><span style={{ minWidth: 66, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{i + 1} de {fotos.length}</span><button type="button" style={b} onClick={() => vai(1)}>Próxima</button></div>
            </div>
            <button ref={bt} type="button" onClick={fecha} style={{ ...b, position: "absolute", right: cel ? 14 : 30, top: cel ? 14 : 24 }}>Fechar</button>
        </div>
    )
}

/**
 * Globo de fotos
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function GloboFotos({ photos = [], titulo = "Nossos encontros", dica = "", spin = 1, scroll = 1, style }: Props) {
    const raiz = React.useRef<HTMLDivElement>(null), palco = React.useRef<HTMLDivElement>(null), cv = React.useRef<HTMLCanvasElement>(null), g = React.useRef<any>(null), tit = React.useRef<HTMLHeadingElement>(null), leg = React.useRef<HTMLDivElement>(null), barra = React.useRef<HTMLDivElement>(null)
    const alvo = RenderTarget.current(), estatico = alvo === RenderTarget.canvas || alvo === RenderTarget.export
    const fotos = React.useMemo(() => photos.filter((f) => f.image?.src), [photos])
    const [aberta, setAberta] = React.useState<null | { i: number; de: any }>(null), [mural, setMural] = React.useState(false)
    const cfg = React.useRef({ spin, scroll }); cfg.current.spin = spin; cfg.current.scroll = scroll
    React.useEffect(() => {
        const c = cv.current, pl = palco.current; if (!c || !pl || !fotos.length) return
        let vivo = true, raf = 0, visivel = false, limpa = () => {}
        const inicia = async () => {
            const T: any = await import(/* webpackIgnore: true */ /* @vite-ignore */ THREE_URL); if (!vivo) return
            const G = criar(T, c, fotos, Object.assign(cfg.current, { aoCarregar: () => { if (estatico) G.quadro(0.001) } })); g.current = G; (c as any).__globo = G
            const tam = () => { G.resize(pl.clientWidth, pl.clientHeight); if (estatico) { G.st.p = G.st.ps = 0.5; G.quadro(0.001) } }
            tam(); const ro = new ResizeObserver(tam); ro.observe(pl)
            if (estatico) { limpa = () => { ro.disconnect(); G.dispose() }; return }
            const E = enxame(G, pl); let q = 0, resta = 0; const prog = () => { const b = raiz.current!.getBoundingClientRect(), H = window.innerHeight, curso = b.height - pl.clientHeight; G.st.p = curso > 60 ? clamp((-b.top + H * 0.62) / (curso + H * 0.62), 0, 1) : clamp((H - b.top) / (H + b.height), 0, 1); resta = Math.max(0, curso + pl.clientHeight + b.top); q = G.st.sol < 0.001 && G.st.p < 0.9 ? 0 : G.st.sol + (curso > 60 ? clamp((-b.top - curso) / pl.clientHeight, 0, 1) : 0) }
            let ant = performance.now()
            const laco = (t: number) => { raf = requestAnimationFrame(laco); const dt = Math.min(0.05, (t - ant) / 1000); ant = t; prog(); G.quadro(dt); E.quadro(q, t / 1000, resta); if (barra.current) { const o = 1 - clamp(G.st.sol * 3.2, 0, 1); barra.current.style.opacity = String(o); barra.current.style.visibility = o < 0.02 ? "hidden" : "visible" }
                if (tit.current) { const e = clamp(G.st.ps / 0.22, 0, 1); const f = (0.3 + 0.7 * e) * (1 - G.st.mural) * (1 - clamp((G.st.ps - 0.54) / 0.16, 0, 1)); tit.current.style.opacity = String(f); const d = (0.5 - G.st.ps) * 90, sp = tit.current.children, li = tit.current.dataset.linha === "1"; if (sp[0]) (sp[0] as HTMLElement).style.transform = `translate3d(${li ? 0 : (1 - e) * 60}px,${li ? d * 0.4 : d}px,0)`; if (sp[1]) (sp[1] as HTMLElement).style.transform = `translate3d(${li ? 0 : (1 - e) * -60}px,${li ? d * 0.4 : -d}px,0)` } }
            const io = new IntersectionObserver((e) => { const v = e[0].isIntersecting; if (v && !visivel) { visivel = true; ant = performance.now(); raf = requestAnimationFrame(laco) } else if (!v && visivel) { visivel = false; cancelAnimationFrame(raf); E.apaga() } }, { rootMargin: "80px" }); io.observe(raiz.current!)
            // arrastar, passar por cima e clicar
            let px = 0, py = 0, x0 = 0, y0 = 0, b = false, id = -1, andou = 0, ult = 0
            const loc = (e: PointerEvent) => { const q = pl.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top] }
            const dn = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("button")) return; b = true; id = e.pointerId; px = x0 = e.clientX; py = y0 = e.clientY; andou = 0; G.st.arr = true; G.st.vx = G.st.vy = G.st.mpv = 0; ult = performance.now() }
            const mv = (e: PointerEvent) => {
                const [x, y] = loc(e)
                if (b && e.pointerId === id) { const dx = e.clientX - px, dy = e.clientY - py, t = performance.now(), dt = Math.max(8, t - ult) / 1000; ult = t; px = e.clientX; py = e.clientY; andou = Math.max(andou, Math.hypot(e.clientX - x0, e.clientY - y0)); if (andou > 6) { try { pl.setPointerCapture(id) } catch {} }
                    if (G.st.muralAlvo) { G.st.mp -= dy * G.st.esc; G.st.mpv = (-dy * G.st.esc) / dt } else { const k = 0.0042 * (700 / Math.max(420, pl.clientHeight)); G.st.ry += dx * k; G.st.vx = clamp(G.st.vx * 0.6 + ((dx * k) / dt) * 0.4, -5, 5); if (e.pointerType !== "touch") { G.st.rx += dy * k * 0.6; G.st.vy = clamp(G.st.vy * 0.6 + ((dy * k) / dt) * 0.18, -1.1, 1.1) } } }
                else if (e.pointerType === "mouse") { const i = (e.target as HTMLElement).closest("button") ? -1 : G.acerta(x, y); G.st.hov = i; pl.style.cursor = i >= 0 ? "pointer" : "grab"; if (leg.current) { const f = i >= 0 ? fotos[G.P[i].foto] : null; leg.current.style.opacity = f ? "1" : "0"; if (f) { leg.current.textContent = [f.album, f.date].filter(Boolean).join(", "); leg.current.style.transform = `translate3d(${Math.min(x + 18, pl.clientWidth - 280)}px,${y + 20}px,0)` } } }
            }
            const up = (e: PointerEvent) => { if (!b || e.pointerId !== id) return; b = false; G.st.arr = false; if (performance.now() - ult > 90) G.st.vx = G.st.vy = G.st.mpv = 0; if (andou < 7 && e.type === "pointerup") { const [x, y] = loc(e), i = G.acerta(x, y); if (i >= 0) { const q = pl.getBoundingClientRect(), k = G.caixa(i); setAberta({ i: G.P[i].foto, de: { x: k.x + q.left, y: k.y + q.top, w: k.w, h: k.h } }) } } }
            const le = () => { G.st.hov = -1; if (leg.current) leg.current.style.opacity = "0" }
            const wh = (e: WheelEvent) => { if (G.st.muralAlvo && G.st.mh > 0) { const n = G.st.mp + e.deltaY * G.st.esc; if (n > 0 && n < G.st.mh) { e.preventDefault(); G.st.mp = n } } }
            pl.addEventListener("pointerdown", dn); pl.addEventListener("pointermove", mv); pl.addEventListener("pointerup", up); pl.addEventListener("pointercancel", up); pl.addEventListener("pointerleave", le); pl.addEventListener("wheel", wh, { passive: false })
            limpa = () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); pl.removeEventListener("pointerdown", dn); pl.removeEventListener("pointermove", mv); pl.removeEventListener("pointerup", up); pl.removeEventListener("pointercancel", up); pl.removeEventListener("pointerleave", le); pl.removeEventListener("wheel", wh); E.dispose(); G.dispose() }
        }
        // só baixa o 3D quando a seção está chegando
        if (estatico) inicia().catch(() => {})
        else { const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { o.disconnect(); inicia().catch((x) => console.warn("Globo:", x)) } }, { rootMargin: "900px" }); o.observe(raiz.current!); limpa = () => o.disconnect() }
        return () => { vivo = false; cancelAnimationFrame(raf); limpa(); g.current = null }
    }, [fotos])
    /** Mede as palavras e escolhe o maior corpo em que nenhuma delas encosta no globo. */
    React.useEffect(() => {
        const h = tit.current, pl = palco.current; if (!h || !pl) return; const [a, b] = Array.from(h.children) as HTMLElement[]
        const cabe = () => {
            const W = pl.clientWidth, H = pl.clientHeight; if (!W || !H) return; h.style.fontSize = "100px"; const wa = a.offsetWidth / 100, wb = b.offsetWidth / 100, m = clamp(W * 0.042, 20, 90), R = 2.6
            const cel = W < 700, d = cel ? (16.4 / Math.max(0.62, (W / H) * 1.25)) * 0.82 : 11.6 * Math.max(1, (1.04 * H) / W), r = ((H / 2) * R * 1.04) / Math.sqrt(d * d - R * R) / Math.tan(Math.PI * (16 / 180)), meia = (y: number) => Math.sqrt(Math.max(0, r * r - y * y))
            h.dataset.linha = W < H * 1.2 ? "1" : ""; if (W < H * 1.2) { const v = wb ? 0.24 : 0, topo = clamp(H * 0.12, 96, 170), f = Math.max(30, Math.min((W - 2 * m) / (wa + v + wb), H / 2 - r - topo - 14, 120)), x = (W - (wa + v + wb) * f) / 2; h.style.fontSize = f + "px"; a.style.cssText += `;left:${x}px;top:${topo}px`; b.style.cssText += `;left:${x + (wa + v) * f}px;right:auto;top:${topo}px;bottom:auto`; return }
            const ta = clamp(H * 0.17, 104, 190), bb = clamp(H * 0.21, 190, 230); let f = Math.min(150, H * 0.17); while (f > 34 && (W / 2 - meia(Math.max(0, H / 2 - ta - f)) - m - 22 < wa * f || W / 2 - meia(Math.max(0, H / 2 - bb - f)) - m - 22 < wb * f)) f -= 1
            h.style.fontSize = f + "px"; a.style.cssText += `;left:${m}px;top:${ta}px`; b.style.cssText += `;left:auto;right:${m}px;top:auto;bottom:${bb}px`
        }
        cabe(); const ro = new ResizeObserver(cabe); ro.observe(pl); (document as any).fonts?.ready.then(cabe); return () => ro.disconnect()
    }, [titulo, estatico])
    React.useEffect(() => { if (g.current) { g.current.st.muralAlvo = mural ? 1 : 0; if (mural) g.current.st.mp = 0 } }, [mural])
    const pal = titulo.trim().split(/\s+/), mei = Math.ceil(pal.length / 2), partes = [pal.slice(0, mei).join(" "), pal.slice(mei).join(" ")]
    const tecla = (e: React.KeyboardEvent) => { const s = g.current?.st; if (!s) return; if (e.key === "ArrowLeft") { s.vx = -1.4; e.preventDefault() } if (e.key === "ArrowRight") { s.vx = 1.4; e.preventDefault() } if (e.key === "Enter") { setAberta({ i: 0, de: { x: window.innerWidth / 2, y: window.innerHeight / 2, w: 200, h: 150 } }) } }
    return (
        <div ref={raiz} className="lada-gl" style={{ position: "relative", width: "100%", height: "100%", ...style }}>
            <div ref={palco} role="group" tabIndex={0} aria-label={`Globo com ${fotos.length} fotos dos eventos. Setas giram, Enter abre as fotos.`} onKeyDown={tecla} style={{ position: estatico ? "relative" : "sticky", top: 0, width: "100%", height: estatico ? 860 : "100vh", maxHeight: "100%", overflow: "hidden", touchAction: "pan-y", cursor: "grab", userSelect: "none", WebkitUserSelect: "none" }}>
                <canvas ref={cv} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
                {/* o título fica na frente do globo e cabe no espaço livre ao lado dele (na tela em pé, em cima) */}
                <h2 ref={tit} aria-label={titulo} style={{ position: "absolute", inset: 0, margin: 0, font: `500 clamp(44px,5.4vw,120px)/1 ${SERIF}`, letterSpacing: "-.015em", color: "#F4EFE3", whiteSpace: "nowrap", pointerEvents: "none", textShadow: "0 2px 40px rgba(6,14,9,.5)" }}>
                    <span aria-hidden style={{ position: "absolute", left: "clamp(20px,4.2vw,90px)", top: "clamp(104px,17vh,190px)" }}>{partes[0]}</span>
                    <span aria-hidden style={{ position: "absolute", right: "clamp(20px,4.2vw,90px)", bottom: "clamp(190px,21vh,230px)" }}>{partes[1]}</span>
                </h2>
                {!fotos.length && <p style={{ position: "absolute", left: 0, right: 0, bottom: "30%", textAlign: "center", color: "#F4EFE3", font: `400 18px ${SANS}` }}>Adicione as fotos dos eventos no painel da direita.</p>}
                <div ref={leg} aria-hidden style={{ position: "absolute", left: 0, top: 0, opacity: 0, transition: "opacity .18s", padding: "8px 14px", borderRadius: 18, background: "rgba(12,29,20,.78)", WebkitBackdropFilter: "blur(8px)", backdropFilter: "blur(8px)", color: "#F4EFE3", font: `500 15px ${SANS}`, whiteSpace: "nowrap", pointerEvents: "none" }} />
                <div ref={barra} style={{ position: "absolute", left: 0, right: 0, bottom: 126, display: "flex", gap: "12px 16px", justifyContent: "space-between", alignItems: "center", padding: "0 clamp(20px,4.2vw,90px)", pointerEvents: "none" }}>
                    {dica && <span style={{ font: `400 17px/1.4 ${SANS}`, color: "rgba(244,239,227,.9)", textShadow: "0 1px 12px rgba(0,0,0,.9)", maxWidth: "clamp(196px,22vw,260px)", minWidth: 0, opacity: mural ? 0 : 1, transition: "opacity .3s" }}>{dica}</span>}
                    <button type="button" aria-pressed={mural} onClick={() => setMural((m) => !m)} style={{ pointerEvents: "auto", flex: "none", marginLeft: "auto", font: `500 16px ${SANS}`, minHeight: 46, padding: "0 22px", borderRadius: 24, border: "1px solid rgba(244,239,227,.4)", background: "rgba(12,29,20,.55)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)", color: "#F4EFE3", cursor: "pointer" }}>{mural ? "Voltar ao globo" : "Ver em mural"}</button>
                </div>
            </div>
            {aberta && createPortal(<Visor fotos={fotos} ini={aberta.i} de={aberta.de} sair={() => setAberta(null)} />, document.body)}
        </div>
    )
}
GloboFotos.displayName = "Globo de fotos"
addPropertyControls(GloboFotos, {
    photos: {
        type: ControlType.Array, title: "Fotos", maxCount: 80,
        control: {
            type: ControlType.Object,
            controls: {
                image: { type: ControlType.ResponsiveImage, title: "Foto" },
                album: { type: ControlType.String, title: "Evento", defaultValue: "Congresso LADA" },
                date: { type: ControlType.String, title: "Data", defaultValue: "[data]" },
                caption: { type: ControlType.String, title: "Legenda", defaultValue: "[legenda]" },
                credit: { type: ControlType.String, title: "Crédito", defaultValue: "" },
            },
        },
    },
    titulo: { type: ControlType.String, title: "Título", defaultValue: "Nossos encontros" },
    dica: { type: ControlType.String, title: "Dica (opcional)", defaultValue: "" },
    spin: { type: ControlType.Number, title: "Giro", defaultValue: 1, min: 0, max: 4, step: 0.25 },
    scroll: { type: ControlType.Number, title: "Rolagem", defaultValue: 1, min: 0, max: 3, step: 0.25 },
})
