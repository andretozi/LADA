// Iguana da LADA: mascote 3D que anda pela tela, segue o cursor, escala as laterais, tropeça e cai.
// Quando chega embaixo do cursor, ela se agacha, pula, se pendura nele e balança até a força acabar.
// @framerDisableUnlink
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js"
const MALHA = [
    "https://cdn.jsdelivr.net/gh/andretozi/LADA@729cff84216391b527f30586e601902f0002e6a3d106e0fac1baf15243f39d9e/componentes/iguana.bin",
    "https://raw.githubusercontent.com/andretozi/LADA/729cff84216391b527f30586e601902f0002e6a3d106e0fac1baf15243f39d9e/componentes/iguana.bin",
]
const META: any = {"nv":6002,"nf":12000,"lo":[-5.9028,-0.026,-1.4104],"hi":[4.1394,3.4986,1.4101],"bones":[["quadril",[-0.9,1.14,0.0],-1],["meio",[0.1,1.2,0.0],0],["ombro",[1.0,1.32,0.0],1],["pescoco",[1.75,1.75,0.0],2],["cabeca",[2.3,2.1,0.0],3],["cauda0",[-1.45,1.051,0.0],0],["cauda1",[-2.05,0.843,0.0],5],["cauda2",[-2.65,0.632,0.0],6],["cauda3",[-3.25,0.462,0.0],7],["cauda4",[-3.85,0.329,0.0],8],["cauda5",[-4.45,0.234,0.0],9],["cauda6",[-5.05,0.167,0.0],10],["coxa_fe",[1.18,1.06,0.52],2],["canela_fe",[1.02,0.62,1.04],12],["pe_fe",[1.42,0.17,1.02],13],["coxa_fd",[1.18,1.06,-0.52],2],["canela_fd",[1.02,0.62,-1.04],15],["pe_fd",[1.42,0.17,-1.02],16],["coxa_te",[-0.92,1.02,0.5],0],["canela_te",[-0.48,0.66,1.12],18],["pe_te",[-1.02,0.17,1.06],19],["coxa_td",[-0.92,1.02,-0.5],0],["canela_td",[-0.48,0.66,-1.12],21],["pe_td",[-1.02,0.17,-1.06],22]]}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

async function carregarMalha(): Promise<ArrayBuffer> {
    let erro: any
    for (const u of MALHA) {
        try {
            const r = await fetch(u)
            if (r.ok) return await r.arrayBuffer()
        } catch (e) {
            erro = e
        }
    }
    throw erro || new Error("malha da iguana indisponível")
}

function geometria(T: any, b: ArrayBuffer) {
    const n = META.nv
    let o = 0
    const q = new Uint16Array(b, o, n * 3); o += n * 6
    const nm = new Int8Array(b, o, n * 3); o += n * 3
    const c = new Uint8Array(b, o, n * 3); o += n * 3
    const si = new Uint8Array(b.slice(o, o + n * 4)); o += n * 4
    const sw = new Uint8Array(b.slice(o, o + n * 4)); o += n * 4
    const f = new Uint16Array(b.slice(o, o + META.nf * 6))
    const p = new Float32Array(n * 3), cl = new Float32Array(n * 3)
    for (let i = 0; i < n * 3; i++) {
        p[i] = META.lo[i % 3] + (q[i] / 65535) * (META.hi[i % 3] - META.lo[i % 3])
        const v = c[i] / 255
        cl[i] = v < 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    }
    const g = new T.BufferGeometry()
    g.setAttribute("position", new T.BufferAttribute(p, 3))
    g.setAttribute("normal", new T.BufferAttribute(new Int8Array(nm), 3, true))
    g.setAttribute("color", new T.BufferAttribute(cl, 3))
    g.setAttribute("skinIndex", new T.BufferAttribute(si, 4))
    g.setAttribute("skinWeight", new T.BufferAttribute(sw, 4, true))
    g.setIndex(new T.BufferAttribute(f, 1))
    return g
}

export function criarIguana(T: any, canvas: HTMLCanvasElement, bin: ArrayBuffer, opt: any) {
    const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
    const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" })
    r.setClearColor(0, 0)
    const cena = new T.Scene()
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, -2000, 2000)
    cena.add(new T.HemisphereLight(0xf7f6e4, 0x35503a, 1.9))
    const l1 = new T.DirectionalLight(0xfff0d2, 2.7); l1.position.set(-2, 6, 6); cena.add(l1)
    const l2 = new T.DirectionalLight(0xcfe9ff, 1.3); l2.position.set(5, 5, -4); cena.add(l2)

    // ---------- corpo
    const mat = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, sheen: 0.55, sheenRoughness: 0.5, sheenColor: 0xdff0c8, clearcoat: 0.22, clearcoatRoughness: 0.45 })
    const corpo = new T.SkinnedMesh(geometria(T, bin), mat)
    const nomes: Record<string, number> = {}
    const ossos = META.bones.map((b: any, i: number) => {
        const o = new T.Bone(); nomes[b[0]] = i; o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false
        return o
    })
    const rest = META.bones.map((b: any) => V(...(b[1] as [number, number, number])))
    const inv = rest.map((p: any) => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z))
    corpo.bindMode = "detached"
    corpo.bind(new T.Skeleton(ossos, inv), new T.Matrix4())
    corpo.frustumCulled = false
    corpo.matrixAutoUpdate = false
    cena.add(corpo)
    const M = ossos.map((o: any) => o.matrixWorld)

    // ---------- cabeça: olhos, pálpebras, língua
    const cabeca = new T.Group(); cabeca.matrixAutoUpdate = false; cena.add(cabeca)
    const cab0 = rest[nomes.cabeca]
    const R_OLHO = 0.335
    const iris = document.createElement("canvas"); iris.width = 4; iris.height = 256
    { const c = iris.getContext("2d")!, g = c.createLinearGradient(0, 0, 0, 256)
      g.addColorStop(0, "#0b0a07"); g.addColorStop(0.268, "#0f0d08"); g.addColorStop(0.285, "#f0cf7d"); g.addColorStop(0.35, "#cf9b46"); g.addColorStop(0.415, "#7a5422"); g.addColorStop(0.44, "#17130b"); g.addColorStop(1, "#17130b")
      c.fillStyle = g; c.fillRect(0, 0, 4, 256) }
    const irisTex = new T.CanvasTexture(iris); irisTex.colorSpace = T.SRGBColorSpace; irisTex.flipY = false
    const gOlho = new T.SphereGeometry(R_OLHO, 32, 24); { const uv = gOlho.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)) }
    const mOlho = new T.MeshPhysicalMaterial({ map: irisTex, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06 })
    const mPalp = new T.MeshPhysicalMaterial({ color: 0x4d7c45, roughness: 0.5, sheen: 0.5, sheenColor: 0xdff0c8 })
    const gPalp = new T.SphereGeometry(R_OLHO * 1.09, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)
    const mLuz = new T.MeshBasicMaterial({ color: 0xffffff })
    const olhos = [1, -1].map((s) => {
        const g = new T.Group(); g.position.set(2.93 - cab0.x, 2.54 - cab0.y, s * 0.655 - cab0.z)
        const b = new T.Mesh(gOlho, mOlho), p = new T.Mesh(gPalp, mPalp)
        const h1 = new T.Mesh(new T.SphereGeometry(0.062, 12, 10), mLuz), h2 = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), mLuz)
        g.add(b, p, h1, h2); cabeca.add(g)
        const eixo = V(0.5, 0.1, s * 0.86).normalize()
        return { s, g, b, p, h1, h2, eixo, dir: eixo.clone() }
    })
    const lingua = new T.Mesh(new T.CapsuleGeometry(0.05, 0.5, 4, 8), new T.MeshStandardMaterial({ color: 0xc65a64, roughness: 0.5 }))
    lingua.rotation.z = Math.PI / 2; lingua.position.set(3.75 - cab0.x, 2.0 - cab0.y, 0); cabeca.add(lingua)

    // ---------- sombra de contato
    const sc = document.createElement("canvas"); sc.width = 128; sc.height = 32
    { const c = sc.getContext("2d")!; c.setTransform(1, 0, 0, 0.25, 0, 0); const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(4,14,8,.62)"); g.addColorStop(0.55, "rgba(4,14,8,.26)"); g.addColorStop(1, "rgba(4,14,8,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128) }
    const sombra = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }))
    sombra.renderOrder = -1; cena.add(sombra)

    // ---------- folhas que voam quando ela pousa
    const fl = document.createElement("canvas"); fl.width = 64; fl.height = 32
    { const c = fl.getContext("2d")!; c.fillStyle = "#fff"; c.beginPath(); c.moveTo(2, 16); c.quadraticCurveTo(26, -8, 62, 16); c.quadraticCurveTo(26, 40, 2, 16); c.fill(); c.globalCompositeOperation = "destination-out"; c.fillRect(6, 15.3, 48, 1.4) }
    const flT = new T.CanvasTexture(fl), gF = new T.PlaneGeometry(1, 0.5), FL = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(gF, new T.MeshBasicMaterial({ map: flT, transparent: true, depthTest: false, color: [0x6f9a4c, 0xa5c882, 0x8a6a35, 0x4f7a45][i % 4] })); m.visible = false; m.renderOrder = 5; cena.add(m); return { m, x: 0, y: 0, vx: 0, vy: 0, r: 0, w: 0, t: 9 } })
    let flN = 0
    function folhas(x: number, n: number, f: number) { for (let i = 0; i < n; i++) { const o = FL[flN++ % FL.length]; Object.assign(o, { x: x + rnd(-1.6, 1.6) * k, y: rnd(2, 10), vx: rnd(-190, 190) * f, vy: rnd(150, 420) * f, r: rnd(0, 6), w: rnd(-9, 9), t: 0 }); o.m.visible = true } }
    function moveFolhas(dt: number) { for (const o of FL) { if (o.t > 1.6) { o.m.visible = false; continue } o.t += dt; o.vy -= 620 * dt; o.vx *= 1 - 1.6 * dt; o.vy *= 1 - 1.5 * dt; o.x += (o.vx + Math.sin(o.t * 9 + o.r) * 34) * dt; o.y = Math.max(3, o.y + o.vy * dt); o.r += o.w * dt * (o.y > 4 ? 1 : 0.1); o.m.position.set(o.x, o.y, 200); o.m.rotation.set(Math.sin(o.t * 7 + o.w) * 0.9, 0, o.r); const e = 0.62 * k; o.m.scale.set(e, e, 1); o.m.material.opacity = clamp((1.6 - o.t) / 0.5, 0, 1) } }

    // ---------- mundo: caminho pelas bordas da tela (px, y para cima)
    let W = 1200, H = 800, k = 26, half = 200, RC = 120, TOPO = 120
    let lados = 0, curva = 0, chao = 0, total = 0
    function resize(w: number, h: number, dpr: number) {
        const antes = total ? S.s / total : 0.2
        W = w; H = h
        const cel = w < 700
        k = (opt.size * (cel ? 0.66 : 1)) / 9.4
        half = Math.ceil(7.4 * k); RC = Math.min(4.6 * k, w * 0.2); TOPO = Math.max(130, h * 0.2)
        lados = Math.max(40, h - RC - TOPO); curva = (Math.PI / 2) * RC; chao = w - 2 * RC; total = 2 * lados + 2 * curva + chao
        r.setPixelRatio(Math.min(dpr, 2)); r.setSize(half * 2, half * 2, false)
        canvas.style.width = canvas.style.height = half * 2 + "px"
        cam.left = cam.bottom = -half; cam.right = cam.top = half; cam.updateProjectionMatrix()
        S.s = clamp(antes * total, 0, total)
        pes.forEach((p) => (p.ok = false))
    }
    // devolve posição e tangente no comprimento s
    function P(s: number, o: any) {
        if (s < lados) { o.x = 0; o.y = H - TOPO - s; o.tx = 0; o.ty = -1; return o }
        s -= lados
        if (s < curva) { const a = Math.PI + s / RC; o.x = RC + Math.cos(a) * RC; o.y = RC + Math.sin(a) * RC; o.tx = -Math.sin(a); o.ty = Math.cos(a); return o }
        s -= curva
        if (s < chao) { o.x = RC + s; o.y = 0; o.tx = 1; o.ty = 0; return o }
        s -= chao
        if (s < curva) { const a = -Math.PI / 2 + s / RC; o.x = W - RC + Math.cos(a) * RC; o.y = RC + Math.sin(a) * RC; o.tx = -Math.sin(a); o.ty = Math.cos(a); return o }
        s -= curva
        o.x = W; o.y = RC + s; o.tx = 0; o.ty = 1; return o
    }
    function projeta(x: number, y: number) {
        const fx = clamp(x, RC, W - RC), esq = { s: clamp(H - TOPO - y, 0, lados), d: x + Math.max(0, y - (H - TOPO)) * 0.5 }, dir = { s: total - clamp(H - TOPO - y, 0, lados), d: W - x + Math.max(0, y - (H - TOPO)) * 0.5 }
        const piso = { s: lados + curva + (fx - RC), d: Math.max(0, y) * (S.lado ? 1.0 : 0.62) + Math.abs(x - fx) * 0.4 }
        const m = [piso, esq, dir].sort((a, b) => a.d - b.d)[0]
        S.lado = m === piso ? 0 : 1
        return m.s
    }

    // ---------- estado
    const S: any = { modo: "anda", s: 0, v: 0, alvo: null, dir: 1, t: 0, fase: 0, lado: 0, psi: -0.5, sob: 0, squash: 0, vsq: 0, trip: 0, tonta: 0, x: 0, y: 0, vx: 0, vy: 0, rot: 0, w: 0, costas: false, tm: 0, passeio: 2, piscar: 2, lid: 0, lingua: 0, tl: 5, olhar: V(0, 0, 1), dorme: false, sono: 0, rol: 0, cx: 0, cy: 0, agacha: 0, mira: 0, frio: 5, forca: 1, G: { x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0 }, phi: 0, phid: 0, el: 0, tv: 0, mao: 2, gx: 2.2, gy: 0.5, dxg: 0, dyg: 0, hb: 0, vhb: 0, pitch: 0, sacode: 0, quicou: false }
    const ptr: any = { x: 0, y: 0, t: -99, ativo: false, mouse: false, sobre: false, v: 0 }
    const PSI = (d: number, abre = 0.46) => (d > 0 ? -abre : -Math.PI + abre)
    const esp = ["quadril", "meio", "ombro", "pescoco", "cabeca"].map((n) => nomes[n])
    const cau = [0, 1, 2, 3, 4, 5, 6].map((i) => nomes["cauda" + i])
    const yaw = new Float32Array(META.bones.length).fill(-0.5), yv = new Float32Array(META.bones.length)
    const pos = rest.map(() => V()), Rm = rest.map(() => new T.Matrix4())
    const pes = [["fe", "ombro"], ["td", "quadril"], ["fd", "ombro"], ["te", "quadril"]].map(([n, pai], i) => {
        const a = nomes["coxa_" + n], b = nomes["canela_" + n], c = nomes["pe_" + n]
        const q = rest[a], j = rest[b], p = rest[c]
        const d1 = j.clone().sub(q), d2 = p.clone().sub(j), polo = j.clone().sub(q.clone().add(p).multiplyScalar(0.5))
        const base = (d: any, po: any) => { const x = d.clone().normalize(), z = x.clone().cross(po).normalize(), y = z.clone().cross(x); return new T.Matrix4().makeBasis(x, y, z) }
        return { n, pai: nomes[pai], a, b, c, q, j, p, L1: d1.length(), L2: d2.length(), polo, i1: base(d1, polo).transpose(), i2: base(d2, polo).transpose(), par: i % 2, ok: false, s: 0, d: 0, h: 0, yaw: 0, y0: 0, s0: 0, d0: 0, t: 1, st: 0, dt: 0 }
    })
    const _m = new T.Matrix4(), _m2 = new T.Matrix4(), _v = V(), _v2 = V(), _o: any = {}, _e = new T.Euler(0, 0, 0, "YZX"), _x = V(), _y = V(), _z = V()
    const PISO = 0.3 // folga para as patas não encostarem na borda da tela
    const OBL = 0.2 // quanto a vista enxerga de cima

    // leva um ponto/orientação do "espaço do corpo" para a tela
    function base(a: number, out: any) {
        if (S.modo !== "anda") {
            const c = Math.cos(S.rot), s = Math.sin(S.rot)
            out.tx = c; out.ty = s; out.x = S.x + (a - 0.1) * k * c; out.y = S.y + (a - 0.1) * k * s; out.h0 = -1.2
            return out
        }
        P(clamp(S.s + (a - 0.1) * k, -400, total + 400), out)
        if (S.s + a * k < 0) out.y = H - TOPO - (S.s + (a - 0.1) * k)
        out.h0 = PISO
        return out
    }
    function mundo(p: any, out: any) {
        base(p.x, _o); const h = (p.y + _o.h0) * k * (1 - S.squash * 0.32) - p.z * OBL * k
        return out.set(_o.x - _o.ty * h, _o.y + _o.tx * h, p.z * k)
    }
    function matriz(i: number, p: any, R: any) {
        mundo(p, _v)
        const sy = 1 - S.squash * 0.32, sx = 1 + S.squash * 0.16
        _x.set(_o.tx * k * sx, _o.ty * k * sx, 0); _y.set(-_o.ty * k * sy, _o.tx * k * sy, 0); _z.set(_o.ty * OBL * k, -_o.tx * OBL * k, k)
        _m.makeBasis(_x, _y, _z).multiply(R); _m.setPosition(_v); M[i].multiplyMatrices(_m, _m2.identity())
    }

    function pose(dt: number) {
        const vel = Math.abs(S.v) / k, and = clamp(vel / 5, 0, 1), T0 = S.t
        const noAr = S.modo !== "anda", pend = S.modo === "pendura", sal = S.modo === "salta", AG = S.agacha
        const est = Math.sin(T0 * 2.1) * 0.5 + 0.5
        // rumo: ombro puxa, quadril e cauda vêm atrás
        const seg = (i: number, alvo: number, tx: number) => (yaw[i] += (alvo - yaw[i]) * (1 - Math.exp(-tx * dt)))
        seg(nomes.ombro, S.psi, 9); seg(nomes.meio, S.psi, 7); seg(nomes.quadril, yaw[nomes.meio], 8); seg(nomes.pescoco, S.psi, 11)
        let ant = yaw[nomes.quadril]; cau.forEach((i, n) => { yv[i] += ((ant - yaw[i]) * (120 - n * 9) - yv[i] * (15 - n * 0.9)) * dt; yaw[i] += clamp(yv[i], -16, 16) * dt; ant = yaw[i] }) // a cauda tem inércia e chicoteia nas viradas
        const ond = (n: number) => Math.sin(S.fase * Math.PI * 2 - n * 0.75) * 0.22 * and
        const trop = S.trip > 0 ? Math.sin(clamp(1 - S.trip, 0, 1) * Math.PI) : 0
        const alt = 1.2 - 0.36 * S.sono - 0.2 * trop - 0.36 * AG - (noAr ? 0 : S.hb) + (noAr ? 0 : Math.sin(S.fase * Math.PI * 4) * 0.035 * and + est * 0.025)
        const rot = (i: number, y: number, pz: number, rx: number) => { _e.set(rx, y, pz); return Rm[i].makeRotationFromEuler(_e) }
        const roll = S.rol + Math.sin(S.fase * Math.PI * 2) * 0.05 * and
        const chute = pend ? Math.sin(T0 * 8.5) * (0.07 + 0.1 * (1 - S.forca)) : 0, lag = pend ? clamp(S.phid * S.dir * 0.05, -0.5, 0.5) : 0
        rot(nomes.meio, yaw[nomes.meio] + ond(0), -0.16 * trop + (noAr ? 0 : S.pitch) + lag * 0.4, roll); pos[nomes.meio].set(0.1, alt, 0)
        rot(nomes.quadril, yaw[nomes.quadril] - ond(1.2) + Math.sin(T0 * 27) * 0.17 * AG, -0.1 * trop + 0.02 * est + (noAr ? 0 : S.pitch) - 0.1 * AG + lag + chute + (pend ? -0.14 : sal ? 0.12 : 0), roll)
        pos[nomes.quadril].copy(rest[nomes.quadril]).sub(rest[nomes.meio]).applyMatrix4(Rm[nomes.quadril]).add(pos[nomes.meio])
        rot(nomes.ombro, yaw[nomes.ombro] + ond(-0.8), -0.3 * trop + 0.03 * est - 0.1 * S.sono + (noAr ? 0 : S.pitch) + 0.1 * AG + (pend ? 0.16 : sal ? 0.1 : 0), roll)
        const liga = (f: number, p: number) => pos[f].copy(rest[f]).sub(rest[p]).applyMatrix4(Rm[p]).add(pos[p])
        liga(nomes.ombro, nomes.meio)
        // cabeça procura o cursor
        const bal = (S.tonta > 0 ? Math.sin(T0 * 9) * 0.28 * Math.min(1, S.tonta) : 0) + (S.sacode > 0 ? Math.sin(T0 * 36) * 0.42 * S.sacode : 0)
        const dy = clamp(S.hy, -1.15, 1.15), dp = clamp(S.hp, -0.42, 0.36)
        rot(nomes.pescoco, yaw[nomes.pescoco] + dy * 0.36, dp * 0.35 - 0.34 * trop - 0.28 * S.sono, roll * 0.5); liga(nomes.pescoco, nomes.ombro)
        rot(nomes.cabeca, yaw[nomes.pescoco] + dy + bal, dp - 0.45 * trop - 0.2 * S.sono, bal * 0.6 + S.incl); liga(nomes.cabeca, nomes.pescoco)
        // cauda com a espiral da marca na ponta
        let pai = nomes.quadril; const anima = S.sono ? 0.25 : 1
        cau.forEach((i, n) => {
            const sob = -(n > 2 ? (n - 2) * (0.13 + 0.05 * Math.sin(T0 * 0.9)) * (1 - and * 0.55) : 0) - (pend ? lag * (0.5 + n * 0.16) * -1 + Math.sin(T0 * 2.6 - n * 0.7) * 0.07 : noAr ? Math.sin(T0 * 11 + n) * 0.2 : 0) - S.lev * 0.05
            rot(i, yaw[i] + Math.sin(T0 * 1.5 - n * 0.6) * 0.07 * anima * (1 + n * 0.12) - ond(2 + n) * 1.25 + (S.sono ? n * 0.2 * S.sono : 0), sob, roll * 0.4)
            liga(i, pai); pai = i
        })
        ;[...esp, ...cau].forEach((i) => matriz(i, pos[i], Rm[i]))
        // pernas
        const mov = pes.some((p) => p.t < 1) ? pes.find((p) => p.t < 1)!.par : -1
        pes.forEach((f, n) => {
            const yb = yaw[f.pai], q = _q.copy(f.q).sub(rest[f.pai]).applyMatrix4(Rm[f.pai]).add(pos[f.pai])
            const alvo = _a.copy(f.p).sub(rest[f.pai]).setY(0); const c = Math.cos(yb), s = Math.sin(yb); const ax = alvo.x * c + alvo.z * s, az = -alvo.x * s + alvo.z * c
            const ra = pos[f.pai].x + ax * (1 + S.sono * 0.12), rd = pos[f.pai].z + az * (1 + S.sono * 0.15)
            const ped = _b
            if (noAr) {
                f.ok = false; const w = Math.sin(T0 * 17 + n * 1.7) * 0.3, lado = f.q.z > 0 ? 1 : -1, frente = n === 0 || n === 2
                const loc = (o: any, x: number, y: number, z: number) => ped.set(o.x + x * c + z * s, o.y + y, o.z - x * s + z * c)
                if (frente && (pend || sal) && !(pend && S.mao === n && S.forca < 0.4)) { const tr = pend ? Math.sin(T0 * 31 + n) * 0.03 * (1 - S.forca) : 0; loc(pos[nomes.ombro], sal ? lerp(0.95, 1.3, clamp(S.el / 0.16, 0, 1)) : 1.2 + tr, sal ? -0.35 : -0.82, lado * 0.17) }
                else if (pend) frente ? loc(pos[nomes.ombro], 0.5 + w * 1.5, -0.95 + Math.cos(T0 * 15) * 0.3, lado * 0.75) : loc(pos[nomes.quadril], -0.5 + Math.sin(T0 * 8.5 + lado * 1.57) * (0.22 + 0.3 * (1 - S.forca)), -0.92 + Math.cos(T0 * 8.5 + lado * 1.57) * 0.16, lado * 0.62)
                else if (sal) loc(pos[nomes.quadril], lerp(0.1, -0.95, clamp(S.el / 0.14, 0, 1)), -0.72, lado * 0.55)
                else
                ped.set(ra + w, S.modo === "deita" && !S.costas ? 0.17 : 0.34 + Math.cos(T0 * 17 + n * 1.7) * 0.2, rd * 1.1); f.yaw = yb
            } else {
                const abs = S.s / k + (ra - 0.1)
                if (!f.ok) { f.ok = true; f.s = abs; f.d = rd; f.t = 1; f.yaw = yb }
                const passo = clamp(0.34 + vel * 0.075, 0.34, 0.92), lead = (S.v / k) * 0.1
                const er = Math.hypot(f.s - abs, f.d - rd)
                if (f.t >= 1 && (er > passo || (vel < 0.4 && er > 0.2)) && (mov < 0 || mov === f.par || er > passo * 1.7)) { f.t = 0; f.s0 = f.s; f.d0 = f.d; f.y0 = f.yaw }
                if (f.t < 1) {
                    f.t = Math.min(1, f.t + dt / clamp(0.2 - vel * 0.011, 0.09, 0.2)); const e = smooth(f.t), sob = clamp((S.v / k) * 0.13, -passo * 0.8, passo * 0.8)
                    f.s = lerp(f.s0, abs + sob + lead, e); f.d = lerp(f.d0, rd, e); f.yaw = lerp(f.y0, yb, e); f.h = Math.sin(f.t * Math.PI) * (0.2 + and * 0.2); if (f.t >= 1) S.vhb += 0.5 + and * 1.1 // cada pisada empurra o corpo
                } else f.h = 0
                ped.set(f.s - S.s / k + 0.1, 0.17 + f.h, f.d + (f.q.z > 0 ? 1 : -1) * Math.cos(yb) * f.h * 0.5)
            }
            // cinemática inversa de dois ossos
            const d = _d.copy(ped).sub(q); let L = d.length(); const mx = (f.L1 + f.L2) * 0.995; if (L > mx) { d.multiplyScalar(mx / L); L = mx; ped.copy(q).add(d) }
            d.divideScalar(L); const po = _p.set(f.polo.x * c + f.polo.z * s, f.polo.y + 0.12, -f.polo.x * s + f.polo.z * c); po.addScaledVector(d, -po.dot(d)).normalize()
            const ca = clamp((f.L1 * f.L1 + L * L - f.L2 * f.L2) / (2 * f.L1 * L), -1, 1), sa = Math.sqrt(1 - ca * ca)
            const j = _j.copy(q).addScaledVector(d, f.L1 * ca).addScaledVector(po, f.L1 * sa)
            const ori = (a: any, b: any, i0: any, R: any) => { _x2.copy(b).sub(a).normalize(); _z2.copy(_x2).cross(po).normalize(); _y2.copy(_z2).cross(_x2); return R.makeBasis(_x2, _y2, _z2).multiply(i0) }
            matriz(f.a, q, ori(q, j, f.i1, Rm[f.a])); matriz(f.b, j, ori(j, ped, f.i2, Rm[f.b]))
            _e.set(0, f.yaw, pend && (n === 0 || n === 2) ? -1.25 : -f.h * 0.9); matriz(f.c, ped, Rm[f.c].makeRotationFromEuler(_e))
        })
        { const yb = yaw[nomes.ombro], x = pos[nomes.ombro].x + 1.2 * Math.cos(yb), z = pos[nomes.ombro].z - 1.2 * Math.sin(yb); S.gx = x; S.gy = pos[nomes.ombro].y - 0.82 - z * OBL } // onde as mãos seguram
        // olhos presos à cabeça
        cabeca.matrix.copy(M[nomes.cabeca]); cabeca.matrixWorldNeedsUpdate = true
        _m.copy(Rm[nomes.cabeca]).transpose(); const alvoL = _v2.copy(S.olhar).applyMatrix4(_m).normalize()
        const lz = _l.set(-0.34, 0.62, 0.7).applyMatrix4(_m).normalize()
        olhos.forEach((o) => {
            const d = o.dir.lerp(_d.copy(alvoL), 1 - Math.exp(-14 * dt)).normalize()
            if (S.tonta > 0) { const a = T0 * 13 * o.s; d.copy(o.eixo).add(_d.set(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0)).normalize() }
            const ang = Math.acos(clamp(d.dot(o.eixo), -1, 1)), mx = 0.62; const u = _d.copy(d); if (ang > mx) u.copy(o.eixo).lerp(d, mx / ang).normalize()
            o.b.quaternion.setFromUnitVectors(_up, u)
            const f = S.lid; _j.copy(o.eixo).cross(_up).normalize(); const a = lerp(-0.62, 1.14, f) // pálpebra
            _p.copy(_up).addScaledVector(o.eixo, -o.eixo.y).normalize(); _b.copy(_p).multiplyScalar(Math.cos(a)).addScaledVector(o.eixo, Math.sin(a)); o.p.quaternion.setFromUnitVectors(_up, _b)
            o.h1.position.copy(u).multiplyScalar(0.5).add(lz).normalize().multiplyScalar(R_OLHO * 0.97); o.h1.visible = o.h2.visible = f < 0.55
            o.h2.position.copy(u).multiplyScalar(1.2).addScaledVector(lz, -0.75).normalize().multiplyScalar(R_OLHO * 0.985)
        })
        lingua.visible = S.lingua > 0; if (S.lingua > 0) lingua.position.x = 3.75 - cab0.x + Math.sin(S.lingua * Math.PI) * 0.55
        // sombra
        base(0.1, _o); const nh = noAr ? Math.max(0, S.y - (1.2 + PISO) * k) : 0
        if (noAr) { sombra.position.set(S.x, (PISO + 0.05) * k, -300); sombra.rotation.z = 0 } else { sombra.position.set(_o.x - _o.ty * (PISO + 0.05) * k, _o.y + _o.tx * (PISO + 0.05) * k, -300); sombra.rotation.z = Math.atan2(_o.ty, _o.tx) }
        const lar = lerp(3.4, 6.6, Math.abs(Math.cos(S.psi))); sombra.scale.set(lar * k * (1 + nh / 500), 1.5 * k, 1); sombra.material.opacity = 1 / (1 + nh / 60)
    }
    const _q = V(), _a = V(), _b = V(), _d = V(), _p = V(), _j = V(), _l = V(), _x2 = V(), _y2 = V(), _z2 = V(), _up = V(0, 1, 0)
    S.hy = 0; S.hp = 0; S.incl = 0; S.lev = 0

    // ---------- ações
    const noChao = () => S.s > lados + curva * 0.8 && S.s < total - lados - curva * 0.8
    function solta(vn = 130, vt = 0) {
        if (S.modo !== "anda") return
        P(S.s, _o); const nx = -_o.ty, ny = _o.tx
        S.x = _o.x + nx * (1.2 + PISO) * k; S.y = _o.y + ny * (1.2 + PISO) * k; S.rot = Math.atan2(_o.ty, _o.tx); S.vx = nx * vn + _o.tx * vt; S.vy = ny * vn + _o.ty * vt
        const g = 2300, alt = Math.max(1, S.y - (1.2 + PISO) * k), t = (S.vy + Math.sqrt(S.vy * S.vy + 2 * g * alt)) / g
        S.costas = Math.abs(S.rot) > 0.5 && Math.random() < 0.55
        const fim = S.costas ? (S.rot > 0 ? Math.PI : -Math.PI) : 0
        S.w = (fim - S.rot) / Math.max(0.25, t); S.rotF = fim; S.modo = "cai"; S.trip = 0; S.v = 0; S.quicou = false; S.agacha = 0
    }
    // ponto em que o corpo fica para as mãos caírem no cursor
    const corpoEm = (gx: number, gy: number, rot: number, o: any) => { const c = Math.cos(rot), n = Math.sin(rot), a = (S.gx - 0.1) * k, h = (S.gy - 1.2) * k; o.x = gx - a * c + h * n; o.y = gy - a * n - h * c; return o }
    function salta() {
        P(S.s, _o); S.x = _o.x; S.y = (1.2 + PISO) * k - S.agacha * 0.3 * k; S.rot = 0; S.dir = ptr.x >= S.x ? 1 : -1; S.modo = "salta"; S.el = 0; S.v = 0; S.rotF = S.dir * Math.PI * 0.5
        const a = corpoEm(ptr.x, ptr.y, S.rotF, {}), dy = Math.max(10, a.y - S.y); S.vy = Math.sqrt(2 * 2300 * (dy + 18)); S.tv = (S.vy - Math.sqrt(Math.max(0, S.vy * S.vy - 2 * 2300 * dy))) / 2300; S.vx = (a.x - S.x) / S.tv; S.vsq = -7; folhas(S.x, 5, 0.5)
    }
    function agarra() { S.modo = "pendura"; S.forca = 1; S.phi = S.rot - S.dir * Math.PI * 0.5; S.phid = clamp(S.vx / (2.6 * k), -7, 7); Object.assign(S.G, { x: ptr.x, y: ptr.y, vx: 0, vy: 0, ax: 0, ay: 0 }); const a = corpoEm(ptr.x, ptr.y, S.rot, {}); S.dxg = S.x - a.x; S.dyg = S.y - a.y; S.mao = Math.random() < 0.5 ? 0 : 2; S.vsq = 3 }
    function larga() {
        S.modo = "cai"; S.quicou = false; S.vx = clamp(S.G.vx * 0.5 + S.phid * Math.cos(S.phi) * 2.6 * k, -700, 700); S.vy = clamp(S.G.vy * 0.4, -300, 420); S.frio = S.t + rnd(8, 13)
        const g = 2300, alt = Math.max(1, S.y - (1.2 + PISO) * k), t = (S.vy + Math.sqrt(S.vy * S.vy + 2 * g * alt)) / g; S.costas = alt > 2 * k && Math.random() < 0.5; S.rotF = S.costas ? Math.sign(S.rot) * Math.PI : 0; S.w = (S.rotF - S.rot) / Math.max(0.2, t)
    }
    const cair = () => (noChao() ? pular() : solta(110 + Math.random() * 90))
    const pular = () => { solta(690, S.v * 0.6); S.costas = false; S.w = 0; S.rotF = 0 }
    const tropecar = () => { if (S.modo === "anda" && S.trip <= 0) S.trip = 1 }

    function update(dt: number) {
        dt = Math.min(dt, 0.05); S.t += dt; S.tm += dt
        const agora = S.t, cursor = ptr.ativo && agora - ptr.t < 7
        S.sono += ((S.dorme ? 1 : 0) - S.sono) * (1 - Math.exp(-3 * dt))
        S.tonta = Math.max(0, S.tonta - dt)
        if (S.modo === "anda") {
            let alvo = S.s
            if (!S.dorme && S.tonta <= 0) {
                if (cursor) { const sp = projeta(ptr.x, ptr.y); const dd = sp - S.s; alvo = Math.abs(dd) > 2.1 * k ? sp - Math.sign(dd) * 1.7 * k : S.s; S.passeio = agora + 2.5 }
                else {
                    if (agora > S.passeio || S.alvo == null) {
                        const q = Math.random(); S.lado = 0
                        S.alvo = q < 0.62 ? rnd(lados + curva, total - lados - curva) : q < 0.78 ? rnd(0, lados) : q < 0.94 ? rnd(total - lados, total) : S.s
                        S.passeio = agora + rnd(5, 10)
                    }
                    alvo = S.alvo
                }
            }
            const marg = 1.2 * k; alvo = clamp(alvo, marg, total - marg)
            const d = alvo - S.s, mx = (Math.abs(d) > 520 ? 320 : 170) * (k / 26) * opt.speed * (noChao() ? 1 : 0.72)
            let vd = Math.abs(d) < 6 ? 0 : clamp(d * 2.4, -mx, mx)
            if (Math.abs(vd) > 12) S.dir = Math.sign(vd)
            const parada = Math.abs(S.v) < 14 && cursor
            const alvoPsi = S.modo === "anda" ? PSI(S.dir, parada ? 0.72 : 0.46) : S.psi
            S.psi += clamp(alvoPsi - S.psi, -7.5 * dt, 7.5 * dt)
            if (Math.abs(alvoPsi - S.psi) > 0.9) vd *= 0.12
            if (S.trip > 0) { S.trip = Math.max(0, S.trip - dt / 0.75); vd *= S.trip > 0.45 ? 0.55 : 0.15; if (S.trip === 0) S.piscar = agora }
            if (S.agacha > 0.02 || S.modo !== "anda") vd = 0
            const va = S.v, am = (Math.abs(vd) > Math.abs(S.v) ? 620 : 1150) * (k / 26); S.v += clamp((vd - S.v) * 9 * dt, -am * dt, am * dt); if (Math.abs(S.v) < 1.2 && vd === 0) S.v = 0 // acelera devagar, freia firme
            S.pitch += (clamp(((S.v - va) / Math.max(dt, 0.001)) * S.dir * 0.00021, -0.17, 0.15) - S.pitch) * (1 - Math.exp(-9 * dt))
            S.s = clamp(S.s + S.v * dt, marg, total - marg)
            S.fase += (Math.abs(S.v) / k) * dt * 0.42
            S.vhb += (-S.hb * 260 - S.vhb * 17) * dt; S.hb = clamp(S.hb + S.vhb * dt, -0.2, 0.25); S.sacode = Math.max(0, S.sacode - dt / 0.55)
            // mira no cursor: agacha, rebola e pula
            const alcanca = opt.pula !== false && cursor && ptr.mouse && !ptr.sobre && !S.dorme && agora > S.frio && noChao() && S.trip <= 0 && S.tonta <= 0 && Math.abs(ptr.x - S.cx) < 5 * k && ptr.y > 3.4 * k && ptr.y < Math.min(H * 0.72, 620) && ptr.v < 420
            S.mira = alcanca ? S.mira + dt : Math.max(0, S.mira - dt * 2)
            S.agacha += ((S.mira > 0.28 ? 1 : 0) - S.agacha) * (1 - Math.exp(-11 * dt))
            if (S.mira > 0.8) { S.mira = 0; salta() }
            if (opt.clumsy > 0 && !S.dorme) {
                const parede = S.s < lados || S.s > total - lados
                if (Math.abs(S.v) > 90 && noChao() && Math.random() < dt * 0.05 * opt.clumsy) tropecar()
                if (parede && S.tm > 3 && Math.random() < dt * 0.16 * opt.clumsy) { solta(); S.tm = 0 }
            }
            if (S.modo === "anda") { P(S.s, _o); S.cx = _o.x - _o.ty * 1.5 * k; S.cy = _o.y + _o.tx * 1.5 * k } else { S.cx = S.x; S.cy = S.y }
        } else if (S.modo === "salta") {
            S.agacha *= Math.exp(-20 * dt); S.el += dt; const alvo = corpoEm(ptr.x, ptr.y, S.rotF, {}), falta = Math.max(0.05, S.tv - S.el)
            S.vx += clamp((alvo.x - S.x) / falta - S.vx, -5200 * dt, 5200 * dt); S.vy -= 2300 * dt; S.x += S.vx * dt; S.y += S.vy * dt; S.rot = S.rotF * smooth(clamp(S.el / (S.tv * 0.9), 0, 1))
            const m = corpoEm(ptr.x, ptr.y, S.rot, {}), d = Math.hypot(S.x - m.x, S.y - m.y)
            if (ptr.ativo && (d < 24 || (S.el > S.tv * 0.8 && d < 74))) agarra()
            else if (S.el > S.tv + 0.16 || !ptr.ativo) { S.G.vx = S.vx; S.G.vy = 0; S.phi = 0; S.phid = 0; const vy = S.vy; larga(); S.vx = S.vx * 0.6; S.vy = vy; S.costas = false; S.rotF = 0; S.w = -S.rot / Math.max(0.2, (vy + Math.sqrt(vy * vy + 4600 * Math.max(1, S.y - 1.5 * k))) / 2300); S.frio = S.t + rnd(3, 6) } // errou o pulo
            S.cx = S.x; S.cy = S.y
        } else if (S.modo === "pendura") {
            // o corpo é um pêndulo preso ao cursor; sacudir cansa mais rápido
            const G = S.G, L = 2.6 * k, kx = 620, cxx = 44, ax = (ptr.x - G.x) * kx - G.vx * cxx, ay = (ptr.y - G.y) * kx - G.vy * cxx; G.vx += ax * dt; G.vy += ay * dt; G.x += G.vx * dt; G.y += G.vy * dt; G.ax = ax; G.ay = ay
            const n = 3, h = dt / n; for (let i = 0; i < n; i++) { const a = -((2300 + clamp(ay, -1900, 6000)) / L) * Math.sin(S.phi) - (clamp(ax, -9000, 9000) / L) * Math.cos(S.phi) - S.phid * 1.15 + Math.sin(S.t * 8.5) * 2.2 * (1 - S.forca); S.phid = clamp(S.phid + a * h, -15, 15); S.phi += S.phid * h } if (Math.abs(S.phi) > 2) { S.phi = Math.sign(S.phi) * 2; S.phid *= -0.4 }
            S.rot = S.dir * Math.PI * 0.5 + S.phi; S.dxg *= Math.exp(-16 * dt); S.dyg *= Math.exp(-16 * dt)
            const a = corpoEm(G.x, G.y - (S.forca < 0.4 ? (0.4 - S.forca) * 0.9 * k : 0), S.rot, {}); S.x = a.x + S.dxg; S.y = a.y + S.dyg
            S.forca -= dt * (1 / 6.5 + Math.min(0.5, Math.hypot(ax, ay) / 26000) + Math.abs(S.phid) * 0.012)
            if (S.forca <= 0 || !ptr.ativo || S.dorme) larga()
            if (S.y < (1.2 + PISO) * k) { larga() }
            S.cx = S.x; S.cy = S.y
        } else {
            if (S.modo === "cai") {
                S.vy -= 2300 * dt; S.x += S.vx * dt; S.y += S.vy * dt; S.rot += S.w * dt
                S.vx *= 1 - 0.25 * dt; S.x = clamp(S.x, 3 * k, W - 3 * k); if (S.x <= 3 * k || S.x >= W - 3 * k) S.vx *= -0.35
                const chaoY = (S.costas ? 1.08 : 1.2 + PISO) * k
                if (S.y <= chaoY && S.vy < 0) {
                    const imp = -S.vy; S.y = chaoY; S.rot = S.rotF; S.vsq = clamp(imp / 130, 1.5, 9); S.w = 0; if (imp > 520) folhas(S.x, Math.round(clamp(imp / 130, 4, 12)), clamp(imp / 1100, 0.5, 1.3))
                    if (imp > 640 && !S.quicou) { S.quicou = true; S.vy = imp * 0.27; S.vx *= 0.55 } // quica uma vez
                    else { S.modo = "deita"; S.tm = 0 }
                    if (imp > 900) S.tonta = S.costas ? 1.9 : 1.1
                }
            } else {
                S.x = clamp(S.x + S.vx * dt, 3 * k, W - 3 * k); S.vx *= Math.exp(-5.5 * dt); const fica = S.costas ? 1.35 : S.tonta > 0 ? 0.5 : 0.16
                if (S.costas) { S.rot = S.rotF + Math.sin(S.t * 8) * 0.07; if (S.tm > fica) { S.costas = false; S.modo = "cai"; S.vy = 520; S.vx = 0; S.w = -S.rotF / 0.452; S.rotF = 0; S.tonta = Math.max(S.tonta, 0.7) } }
                else if (S.tm > fica) { S.modo = "anda"; S.rot = 0; S.vx = 0; S.sacode = S.tonta > 0 ? 1 : 0; S.s = lados + curva + clamp(S.x - RC, 0, chao); S.tm = 0; S.v = 0 }
            }
            S.cx = S.x; S.cy = S.y
        }
        S.vsq += (-S.squash * 260 - S.vsq * 15) * dt; S.squash = clamp(S.squash + S.vsq * dt, -0.5, 1)
        // olhar
        mundo(pos[nomes.cabeca], _v); P(S.s, _o)
        let gx = cursor ? ptr.x - _v.x : Math.sin(S.t * 0.35) * 500 + S.dir * 160, gy = cursor ? ptr.y - _v.y : Math.sin(S.t * 0.5) * 130 + 60
        const voo = S.modo !== "anda", tx = voo ? Math.cos(S.rot) : _o.tx, ty = voo ? Math.sin(S.rot) : _o.ty
        const al = gx * tx + gy * ty, at = -gx * ty + gy * tx
        S.olhar.set(al, at, 300).normalize(); if (S.modo === "pendura") S.olhar.set((S.forca < 0.4 ? -0.8 : 0.5 + Math.sin(S.t * 1.1) * 0.3) * S.dir, S.forca < 0.4 ? -0.35 : -0.62, 0.75).normalize()
        let hy = Math.atan2(-S.olhar.z, S.olhar.x) - yaw[nomes.pescoco]; while (hy > Math.PI) hy -= 2 * Math.PI; while (hy < -Math.PI) hy += 2 * Math.PI
        const hp = Math.asin(clamp(S.olhar.y, -1, 1)); const m = 1 - Math.exp(-7 * dt), dorm = 1 - S.sono
        S.hy += (clamp(hy, -1.1, 1.1) * 0.8 * dorm - S.hy) * m; S.hp += (clamp(hp, -0.5, 0.8) * 0.8 * dorm - S.hp) * m
        S.incl += (((cursor && Math.abs(S.v) < 8 ? Math.sin(S.t * 0.8) * 0.14 : 0) * dorm) - S.incl) * m
        // piscar e língua
        let lid = 0
        if (S.t > S.piscar) { const p = (S.t - S.piscar) / 0.2; lid = p < 1 ? Math.sin(p * Math.PI) : 0; if (p >= 1) S.piscar = S.t + rnd(1.6, 5) }
        if (S.modo === "pendura") lid = S.forca < 0.4 ? -0.35 : lid; if (S.trip > 0.1) lid = Math.max(lid, 0.85); if (S.tonta > 0) lid = Math.max(lid, 0.28)
        S.lid += (Math.max(lid, S.sono) - S.lid) * (1 - Math.exp(-34 * dt))
        if (S.lingua > 0) S.lingua = Math.max(0, S.lingua - dt / 0.34); else if (S.t > S.tl && S.modo === "anda" && !S.dorme) { S.lingua = 1; S.tl = S.t + rnd(5, 13) }
        moveFolhas(dt); pose(dt)
    }
    function render() {
        const px = Math.round(S.cx), py = Math.round(S.cy)
        cam.position.set(px, py, 0); canvas.style.transform = `translate3d(${px - half}px,${H - py - half}px,0)`
        cena.matrixWorldAutoUpdate = true; r.render(cena, cam)
    }
    const perto = (x: number, y: number) => Math.hypot(x - S.cx, y - S.cy) < 2.6 * k
    return { S, ptr, resize, update, render, cair, pular, tropecar, salta, larga, perto, opt, limites: () => ({ total, lados, curva, chao, k, half, W, H }), dispose: () => { r.dispose(); corpo.geometry.dispose() } }
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function IguanaViva(props: any) {
    const { tamanho = 290, ritmo = 1, desastrada = 1, reage = true, botao = true, pula = true } = props
    const naTela = typeof window !== "undefined" && RenderTarget.current() !== RenderTarget.canvas && RenderTarget.current() !== RenderTarget.export
    const ref = useRef<HTMLCanvasElement>(null), api = useRef<any>(null)
    const [montada, setMontada] = useState(false), [dorme, setDorme] = useState(false)
    useEffect(() => { setMontada(true); try { setDorme(localStorage.getItem("lada-iguana") === "dorme") } catch {} }, [])
    useEffect(() => { if (api.current) api.current.S.dorme = dorme }, [dorme])
    useEffect(() => { if (api.current) Object.assign(api.current.opt, { speed: ritmo, clumsy: desastrada }) }, [ritmo, desastrada])
    useEffect(() => {
        const cv = ref.current
        if (!cv || (naTela && !montada)) return
        let vivo = true, raf = 0, limpa = () => {}
        ;(async () => {
            const [T, bin] = await Promise.all([import(/* webpackIgnore: true */ /* @vite-ignore */ THREE_URL), carregarMalha()])
            if (!vivo) return
            const ig = criarIguana(T, cv, bin, { size: tamanho, speed: ritmo, clumsy: desastrada, pula }); api.current = ig; (cv as any).__iguana = ig
            if (!naTela) {
                const b = cv.parentElement!.getBoundingClientRect(); ig.resize(Math.max(420, b.width), Math.max(260, b.height), 1.5); ig.S.s = ig.limites().lados + ig.limites().curva + ig.limites().chao * 0.5; ig.S.alvo = ig.S.s; ig.S.passeio = 1e9; ig.opt.clumsy = 0
                for (let i = 0; i < 40; i++) ig.update(1 / 60); ig.render(); cv.style.opacity = "1"; return
            }
            const med = () => ig.resize(document.documentElement.clientWidth, window.innerHeight, window.devicePixelRatio || 1)
            med(); ig.S.s = ig.limites().lados + ig.limites().curva * 0.5; ig.S.dorme = (() => { try { return localStorage.getItem("lada-iguana") === "dorme" } catch { return false } })()
            ig.S.alvo = ig.limites().lados + ig.limites().curva + ig.limites().chao * 0.36; ig.S.passeio = 6
            let ux = 0, uy = 0, ut = 0
            const mv = (e: PointerEvent) => { if (!e.isTrusted) return; const t = performance.now(), d = Math.max(8, t - ut); ig.ptr.v += ((Math.hypot(e.clientX - ux, e.clientY - uy) / d) * 1000 - ig.ptr.v) * 0.4; ux = e.clientX; uy = e.clientY; ut = t; ig.ptr.x = e.clientX; ig.ptr.y = window.innerHeight - e.clientY; ig.ptr.t = ig.S.t; ig.ptr.ativo = true; ig.ptr.mouse = e.pointerType === "mouse"; const a = e.target as HTMLElement; ig.ptr.sobre = !!(a && a.closest && a.closest("a,button,input,textarea,select,label,[role=dialog],[role=button],[data-sem-iguana]")) }
            const sai = () => { ig.ptr.ativo = false }
            const dn = (e: PointerEvent) => { mv(e); const alvo = e.target as HTMLElement; if (!reage || (alvo.closest && alvo.closest("a,button,input,textarea,select,[role=dialog],[role=button]"))) return; if (ig.perto(e.clientX, window.innerHeight - e.clientY)) ig.cair() }
            let sy = window.scrollY; const sc = () => { const d = Math.abs(window.scrollY - sy); sy = window.scrollY; const L = ig.limites(); if (d > 170 && (ig.S.s < L.lados || ig.S.s > L.total - L.lados) && Math.random() < 0.25 * ig.opt.clumsy) ig.cair() }
            let ant = performance.now()
            const laco = (t: number) => { raf = requestAnimationFrame(laco); const dt = (t - ant) / 1000; ant = t; if (t - ut > 60) ig.ptr.v *= 0.9; ig.update(dt); ig.render() }
            const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { ant = performance.now(); raf = requestAnimationFrame(laco) } }
            window.addEventListener("pointermove", mv, { passive: true }); window.addEventListener("pointerdown", dn, { passive: true }); window.addEventListener("resize", med); window.addEventListener("scroll", sc, { passive: true }); document.addEventListener("visibilitychange", vis); document.documentElement.addEventListener("pointerleave", sai)
            cv.style.opacity = "1"; vis()
            limpa = () => { document.documentElement.removeEventListener("pointerleave", sai); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerdown", dn); window.removeEventListener("resize", med); window.removeEventListener("scroll", sc); document.removeEventListener("visibilitychange", vis); ig.dispose() }
        })().catch((e) => console.warn("Iguana:", e))
        return () => { vivo = false; cancelAnimationFrame(raf); limpa(); api.current = null }
    }, [montada, tamanho, reage, pula])

    const tela = <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, opacity: 0, transition: "opacity .6s", pointerEvents: "none", willChange: "transform" }} />
    if (!naTela) return <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", ...props.style }}>{tela}</div>
    if (!montada) return null
    const alterna = () => setDorme((d) => { try { localStorage.setItem("lada-iguana", d ? "anda" : "dorme") } catch {} return !d })
    return createPortal(
        <>
            <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 30 }}>{tela}</div>
            {botao && (
                <button type="button" className="lada-sono" onClick={alterna} aria-pressed={dorme} title={dorme ? "Acordar a iguana" : "Pôr a iguana para dormir"} aria-label={dorme ? "Acordar a iguana" : "Pôr a iguana para dormir"}>
                    <style>{`.lada-sono{position:fixed;right:18px;bottom:18px;z-index:31;width:44px;height:44px;border-radius:50%;border:1px solid rgba(244,239,227,.28);background:rgba(16,38,26,.5);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#F4EFE3;display:grid;place-items:center;cursor:pointer;opacity:.75;transition:opacity .2s,background .2s}.lada-sono:hover{opacity:1;background:rgba(16,38,26,.8)}.lada-sono:focus-visible{opacity:1;outline:2px solid #E3C78F;outline-offset:3px}`}</style>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{dorme ? <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5" /></> : <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" />}</svg>
                </button>
            )}
        </>,
        document.body
    )
}

IguanaViva.displayName = "Iguana que anda pela tela"
addPropertyControls(IguanaViva, {
    tamanho: { type: ControlType.Number, title: "Tamanho", defaultValue: 290, min: 120, max: 480, step: 10, unit: "px" },
    ritmo: { type: ControlType.Number, title: "Ritmo", defaultValue: 1, min: 0.3, max: 2, step: 0.1 },
    desastrada: { type: ControlType.Number, title: "Desastrada", defaultValue: 1, min: 0, max: 3, step: 0.5, description: "0 = nunca tropeça nem cai." },
    reage: { type: ControlType.Boolean, title: "Clique", defaultValue: true, enabledTitle: "Pula ou cai", disabledTitle: "Ignora" },
    pula: { type: ControlType.Boolean, title: "Pula no cursor", defaultValue: true },
    botao: { type: ControlType.Boolean, title: "Botão dormir", defaultValue: true },
})
