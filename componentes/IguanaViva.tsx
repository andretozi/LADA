// Iguana 3D da LADA: segue o cursor, escala o cipó, tropeça e cai.
// A cabeça usa a ilustração do manual de identidade projetada em um volume 3D.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js"

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => {
    t = clamp(t, 0, 1)
    return t * t * (3 - 2 * t)
}
const damp = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.exp(-k * dt))
const table = (xs: number[][], x: number, i: number) => {
    if (x <= xs[0][0]) return xs[0][i]
    for (let k = 1; k < xs.length; k++) {
        if (x <= xs[k][0]) {
            const a = xs[k - 1], b = xs[k]
            return lerp(a[i], b[i], (x - a[0]) / (b[0] - a[0]))
        }
    }
    return xs[xs.length - 1][i]
}
function rng(seed: number) {
    let a = seed >>> 0
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

// ---------- caminho: raiz no chão que sobe em arco e vira galho ----------
function buildPath(W: number, U: number, narrow: boolean) {
    const gy = narrow ? -4.35 : -4.25
    const R1 = narrow ? 2.7 : 6.7
    const top = narrow ? 1.2 : 1.36
    const x1 = narrow ? -W * 0.27 : W * 0.5 - 8.9
    const ds = 0.06
    const X: number[] = [], Y: number[] = [], A: number[] = []
    let x = -W / 2 - 14, y = gy, a = 0
    const push = () => { X.push(x); Y.push(y); A.push(a) }
    push()
    const step = () => { x += Math.cos(a) * ds; y += Math.sin(a) * ds; push() }
    while (x < x1) step()
    const sArc = X.length * ds
    while (a < top) { a += ds / R1; step() }
    const R2 = narrow ? 1.5 : 3.6
    while (a > 0.12) { a -= ds / R2; step() }
    for (let i = 0; i < 260; i++) step()
    const total = (X.length - 1) * ds
    const at = (s: number, o: any) => {
        const f = clamp(s / ds, 0, X.length - 1.001)
        const i = f | 0, t = f - i
        o.x = lerp(X[i], X[i + 1], t)
        o.y = lerp(Y[i], Y[i + 1], t)
        o.a = lerp(A[i], A[i + 1], t)
        return o
    }
    const rad = (s: number) => U * lerp(0.4, 0.2, smooth((s - sArc) / (total - sArc)))
    const closest = (px: number, py: number, lo: number, hi: number) => {
        let best = lo, bd = 1e9
        for (let s = lo; s <= hi; s += 0.18) {
            const i = Math.min(X.length - 1, Math.round(s / ds))
            const nx = -Math.sin(A[i]), ny = Math.cos(A[i])
            const dx = X[i] + nx * U * 0.7 - px, dy = Y[i] + ny * U * 0.7 - py
            const d = dx * dx + dy * dy
            if (d < bd) { bd = d; best = s }
        }
        return best
    }
    const sOfX = (px: number) => {
        for (let i = 0; i < X.length; i++) if (X[i] >= px) return i * ds
        return total
    }
    return { at, rad, closest, sOfX, total, sArc, x1, gy, R1, topY: 0.7 }
}

// ---------- texturas desenhadas no mesmo estilo do manual ----------
const C = { mata: "#173323", musgo: "#2C4934", verde: "#3f5f3d", folha: "#587a48", oliva: "#6d7038", ouro: "#c9ab6b", ouroEsc: "#7E6030", linho: "#F4EFE3" }

function bodyTexture(samples: any[], len: number) {
    const cv = document.createElement("canvas")
    cv.width = 4096; cv.height = 512
    const g = cv.getContext("2d")!
    const px = cv.width / len, H = cv.height
    const xAt = (u: number) => {
        let b = samples[0]
        for (const q of samples) { if (q.u0 !== undefined && q.body && q.u0 >= u) { b = q; break } }
        return b.l * px
    }
    const tipEnd = samples.find((q: any) => q.body).l * px
    const tailEnd = xAt(-1.3), neck = xAt(0.05)
    g.fillStyle = C.mata; g.fillRect(0, 0, cv.width, H)
    const r = rng(7)
    // cauda: anéis alternados, com trama hexagonal na ponta
    let x = 0, k = 0
    while (x < tailEnd) {
        const w = lerp(46, 130, x / tailEnd)
        const hex = x < tipEnd * 0.95 && k % 3 !== 2
        g.fillStyle = k % 2 ? C.verde : "#21442f"
        g.fillRect(x, 0, w, H)
        if (hex) {
            g.save(); g.beginPath(); g.rect(x, 0, w, H); g.clip()
            g.strokeStyle = C.ouro; g.lineWidth = 2.2; g.globalAlpha = 0.85
            const s = 15
            for (let j = 0; j < H / (s * 1.5) + 1; j++)
                for (let i = -1; i < w / (s * 1.73) + 2; i++) {
                    const cx = x + i * s * 1.732 + (j % 2 ? s * 0.866 : 0), cy = j * s * 1.5
                    g.beginPath()
                    for (let q = 0; q < 7; q++) {
                        const a = (q / 6) * Math.PI * 2 + Math.PI / 6
                        g[q ? "lineTo" : "moveTo"](cx + Math.cos(a) * s, cy + Math.sin(a) * s)
                    }
                    g.stroke()
                }
            g.restore()
        }
        g.strokeStyle = C.ouro; g.lineWidth = 6
        g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 18, H / 2, x, H); g.stroke()
        x += w; k++
    }
    // tronco e pescoço: escamas
    const sc = 46
    const x0 = tailEnd - 30
    for (let col = Math.ceil((cv.width + sc - x0) / (sc * 0.62)); col >= 0; col--) {
        for (let row = -1; row < H / sc + 1; row++) {
            const cx = x0 + col * sc * 0.62, cy = row * sc + (col % 2 ? sc / 2 : 0)
            const t = r()
            g.fillStyle = t < 0.42 ? "#1b3b29" : t < 0.8 ? C.verde : t < 0.95 ? "#4c6d43" : "#5d6a36"
            g.beginPath(); g.arc(cx, cy, sc * 0.56, 0, Math.PI * 2); g.fill()
            g.strokeStyle = C.ouro; g.lineWidth = 3
            g.beginPath(); g.arc(cx, cy, sc * 0.54, -Math.PI * 0.6, Math.PI * 0.6); g.stroke()
        }
    }
    // faixa dorsal em blocos
    g.fillStyle = C.verde; g.fillRect(tailEnd, 0, cv.width - tailEnd, 46)
    for (let i = 0, q = tailEnd; q < cv.width; i++) {
        const w = 70 + r() * 40
        g.fillStyle = i % 3 === 1 ? C.oliva : i % 2 ? C.folha : C.verde
        g.fillRect(q, 0, w, 46)
        g.strokeStyle = C.ouro; g.lineWidth = 5; g.strokeRect(q, -10, w, 56)
        q += w
    }
    // ventre listrado
    const by = H * 0.74
    g.fillStyle = "#1b3b29"; g.fillRect(tailEnd, by, neck - tailEnd + 120, H - by)
    for (let q = tailEnd, i = 0; q < neck + 120; q += 26, i++) {
        g.fillStyle = i % 2 ? C.verde : "#1b3b29"; g.fillRect(q, by, 26, H - by)
        g.strokeStyle = C.ouro; g.lineWidth = 2.6
        g.beginPath(); g.moveTo(q, by); g.lineTo(q + 5, H); g.stroke()
    }
    g.strokeStyle = C.ouro; g.lineWidth = 6
    g.beginPath(); g.moveTo(tailEnd, by); g.lineTo(neck + 120, by); g.stroke()
    return cv
}
function headTexture() {
    const cv = document.createElement("canvas"); cv.width = 1296; cv.height = 1020
    const g = cv.getContext("2d")!, r = rng(11)
    const path = (p: number[][], close = true) => {
        g.beginPath(); p.forEach((q, i) => (q.length > 2 ? g.quadraticCurveTo(q[2], q[3], q[0], q[1]) : g[i ? "lineTo" : "moveTo"](q[0], q[1]))); if (close) g.closePath()
    }
    const line = (p: number[][], w = 4, c = C.ouro) => { path(p, false); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.stroke() }
    const clip = (p: number[][], fn: () => void) => { g.save(); path(p); g.clip(); fn(); g.restore() }
    const greens = ["#1d3d2b", "#2f5038", "#3f5f3d", "#4d6d40", "#5f6c36"]
    // placas irregulares
    const cells = (x0: number, y0: number, x1: number, y1: number, sz: number) => {
        const J = (i: number, j: number, k: number) => { const t = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5; return (t - Math.floor(t) - 0.5) * sz * 0.34 }
        for (let j = 0; y0 + j * sz * 0.86 < y1 + sz; j++) for (let i = 0; x0 + i * sz < x1 + sz; i++) {
            const cx = x0 + (i + (j % 2) / 2) * sz, cy = y0 + j * sz * 0.86
            g.beginPath()
            for (let k = 0; k < 6; k++) {
                const a = (k / 6) * Math.PI * 2 + Math.PI / 6, vx = cx + Math.cos(a) * sz * 0.577, vy = cy + Math.sin(a) * sz * 0.577
                const ki = Math.round(vx / (sz * 0.5)), kj = Math.round(vy / (sz * 0.29)); g[k ? "lineTo" : "moveTo"](vx + J(ki, kj, 1), vy + J(ki, kj, 2))
            }
            g.closePath(); g.fillStyle = greens[Math.min(4, (r() * r() * 5.4) | 0)]; g.fill(); g.strokeStyle = C.ouro; g.lineWidth = 3.2; g.stroke()
        }
    }
    const scales = (x0: number, y0: number, x1: number, y1: number, sc: number) => {
        for (let y = y1, j = 0; y > y0 - sc; y -= sc * 0.6, j++) for (let x = x0 + (j % 2 ? sc / 2 : 0); x < x1 + sc; x += sc) {
            g.fillStyle = greens[Math.min(4, (r() * r() * 5) | 0)]; g.beginPath(); g.arc(x, y, sc * 0.54, 0, 7); g.fill()
            g.strokeStyle = C.ouro; g.lineWidth = 3.2; g.beginPath(); g.arc(x, y, sc * 0.52, 0, Math.PI); g.stroke()
        }
    }
    const disc = (x: number, y: number, a: number, b: number, f: string, w = 4) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = f; g.fill(); if (w) { g.strokeStyle = C.ouro; g.lineWidth = w; g.stroke() } }
    g.fillStyle = "#2c4934"; g.fillRect(0, 0, 1296, 1020)
    const jaw = [[1200, 455], [1130, 494], [760, 690, 940, 560], [575, 800, 670, 752], [470, 822, 520, 824], [312, 765, 390, 826]]
    clip([[0, 0], [548, 0], [545, 150], [478, 338, 486, 240], [288, 640, 320, 480], [312, 765], [350, 1020], [0, 1020]], () => scales(0, 100, 560, 1020, 52))
    line([[545, 150], [478, 338, 486, 240], [288, 640, 320, 480], [312, 765, 284, 720], [350, 1010, 304, 900]], 5)
    // crânio e mandíbula
    const mouth = [[1200, 394], [985, 414, 1090, 410], [775, 420, 880, 420], [578, 492, 690, 438]]
    clip([[545, 120], [1260, 60], [1260, 394], ...mouth.slice(1), [560, 430], [478, 338], [490, 240]], () => { cells(470, 120, 900, 520, 38); cells(890, 110, 1240, 430, 62) })
    clip([[1260, 394], ...mouth.slice(1), [560, 560], [700, 640], [760, 690], [1130, 494], [1260, 440]], () => cells(540, 400, 1240, 720, 46))
    // escamas labiais
    for (let i = 0; i < 13; i++) {
        const x = 1180 - i * 46, up = i < 9 ? 396 + i * 3 : 420 + (i - 8) * 15, w = 46
        g.fillStyle = greens[1 + (i % 3)]; g.strokeStyle = C.ouro; g.lineWidth = 3.4
        g.beginPath(); g.moveTo(x - w, up + 2); g.quadraticCurveTo(x - w, up - 44, x - w / 2, up - 44); g.quadraticCurveTo(x, up - 44, x, up); g.fill(); g.stroke()
        g.beginPath(); g.moveTo(x - w, up + 8); g.quadraticCurveTo(x - w, up + 52, x - w / 2, up + 52); g.quadraticCurveTo(x, up + 52, x, up + 6); g.fill(); g.stroke()
    }
    line(mouth, 17); line(mouth, 9, "#10261a")
    // órbita
    disc(783, 262, 152, 112, "#4d6d40", 4)
    for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; line([[783 + Math.cos(a) * 130, 262 + Math.sin(a) * 92], [783 + Math.cos(a) * 152, 262 + Math.sin(a) * 112]], 3.2) }
    disc(783, 262, 130, 92, "#2f5038", 4)
    ;[[100, 24], [116, 44], [128, 62]].forEach((q, i) => line([[783 - q[0], 276 + i * 5], [783 + q[0], 272 + i * 5, 783, 330 + q[1] * 0.75]], 3.4))
    // narina
    disc(1118, 300, 34, 38, "#8a7d42", 4); disc(1119, 299, 16, 24, "#10261a", 3)
    // bochecha: contas, placas e escudo
    for (let i = 0; i < 150; i++) {
        const a = Math.PI * (0.72 + r() * 0.75), R = 128 + r() * 95, x = 495 + Math.cos(a) * R * 0.92, y = 685 + Math.sin(a) * R * 1.12
        if (y > 430 && x > 345) disc(x, y, 9 + r() * 3, 9 + r() * 3, "#3f5f3d", 2.8)
    }
    for (let i = 0; i < 34; i++) { const a = Math.PI * (0.02 + (i / 34) * 0.96); for (let k = 0; k < 2; k++) disc(495 + Math.cos(a) * (122 + k * 21), 685 + Math.sin(a) * (112 + k * 17), 9.5, 9.5, "#3f5f3d", 2.8) }
    ;[[520, 560, 30, 26], [570, 566, 34, 28], [622, 590, 36, 34], [612, 648, 42, 46], [664, 620, 38, 46], [690, 566, 40, 24], [744, 594, 34, 22], [646, 545, 34, 22]].forEach((q) => disc(q[0], q[1], q[2], q[3], "#587a48", 4))
    disc(495, 685, 104, 104, "#10261a", 5); disc(495, 685, 80, 80, "#587a48", 5)
    disc(512, 408, 42, 68, "#8a7d42", 5); line([[498, 362], [512, 408, 492, 398]], 9, "#e2c98c")
    // papada
    clip([...jaw, [350, 1020], [1296, 1020], [1296, 455]], () => {
        g.fillStyle = "#315539"; g.fillRect(0, 440, 1296, 600)
        ;[[380, 974, 575, 802, 430, 880], [550, 978, 1050, 534, 600, 800], [640, 1020, 870, 720, 700, 860], [757, 1020, 868, 770, 790, 880], [838, 1016, 905, 850, 890, 930]].forEach((q) => line([[q[0], q[1]], [q[2], q[3], q[4], q[5]]], 4.5))
    })
    line(jaw, 5.5)
    ;[[868, 548], [914, 546], [957, 541], [996, 530], [880, 576], [918, 570], [824, 587], [854, 600], [788, 621], [810, 628], [767, 646]].forEach((q) => { g.fillStyle = "#e0c585"; g.beginPath(); g.moveTo(q[0] - 8, q[1] + 8); g.quadraticCurveTo(q[0], q[1] - 16, q[0] + 8, q[1] + 8); g.fill() })
    return cv
}
function limbTexture() {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512
    const g = cv.getContext("2d")!
    for (let i = 0; i < 9; i++) {
        g.fillStyle = i % 2 ? C.verde : "#355a3b"
        g.fillRect(0, i * 60, 256, 60)
        g.strokeStyle = C.ouro; g.lineWidth = 4.5
        g.beginPath(); g.moveTo(0, i * 60)
        g.bezierCurveTo(64, i * 60 + 22, 192, i * 60 - 22, 256, i * 60); g.stroke()
    }
    return cv
}
function leafTexture(a: string, b: string, line: string) {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512
    const g = cv.getContext("2d")!
    g.fillStyle = a; g.fillRect(0, 0, 128, 512)
    g.fillStyle = b; g.fillRect(128, 0, 128, 512)
    g.strokeStyle = line; g.lineWidth = 6; g.lineCap = "round"
    g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 512); g.stroke()
    g.lineWidth = 4
    for (let i = 0; i < 6; i++) {
        const y = 440 - i * 74
        g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(70, y - 30, 0, y - 74); g.stroke()
        g.beginPath(); g.moveTo(128, y - 26); g.quadraticCurveTo(186, y - 56, 256, y - 100); g.stroke()
    }
    return cv
}
function barkTexture() {
    const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 256
    const g = cv.getContext("2d")!, r = rng(3)
    g.fillStyle = "#24402d"; g.fillRect(0, 0, 1024, 256)
    for (let i = 0; i < 30; i++) {
        const y = (i / 30) * 256
        g.strokeStyle = i % 5 === 0 ? "rgba(191,155,94,.55)" : i % 2 ? "rgba(18,40,28,.9)" : "rgba(74,104,70,.75)"
        g.lineWidth = i % 5 === 0 ? 2 : 3 + r() * 4
        g.beginPath(); g.moveTo(0, y)
        const p = r() * 6
        for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin((x / 1024) * Math.PI * 4 + p) * 7)
        g.stroke()
    }
    return cv
}

// ---------- cena ----------
function createScene(THREE: any, canvas: HTMLCanvasElement, headImg: HTMLImageElement | null, opt: any) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" })
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    const scene = new THREE.Scene()
    const FOV = 28, DIST = 5 / Math.tan((FOV / 2) * (Math.PI / 180))
    const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 60)
    camera.position.set(0, 0, DIST)
    scene.fog = new THREE.Fog(new THREE.Color(C.mata), DIST + 0.5, DIST + 11)

    const V = THREE.Vector3
    const tex = (cv: any, srgb = true) => {
        const t = cv instanceof HTMLImageElement ? new THREE.Texture(cv) : new THREE.CanvasTexture(cv)
        if (srgb) t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 8; t.needsUpdate = true
        return t
    }

    // luz
    scene.add(new THREE.HemisphereLight(0xf4efe3, 0x24503a, 2.2))
    const key = new THREE.DirectionalLight(0xfff1d6, 3)
    key.position.set(-5, 9, 9); key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    Object.assign(key.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 34 })
    key.shadow.bias = -0.002; key.shadow.normalBias = 0.05
    scene.add(key)
    const rim = new THREE.DirectionalLight(0xe2c07c, 1.9)
    rim.position.set(7, 3, -6); scene.add(rim)

    let W = 10, U = 3, narrow = false, path: any = null
    const world = new THREE.Group(); scene.add(world)
    const plants = new THREE.Group(); world.add(plants)
    const igu = new THREE.Group(); world.add(igu)

    // ---- corpo ----
    const ctrl = [
        [-2.46, 0.585, 0.066, 0.066], [-2.2, 0.5, 0.083, 0.083], [-1.9, 0.42, 0.108, 0.104], [-1.6, 0.4, 0.142, 0.136],
        [-1.32, 0.42, 0.19, 0.18], [-1.05, 0.43, 0.255, 0.245], [-0.7, 0.42, 0.3, 0.3], [-0.3, 0.43, 0.312, 0.312],
        [0, 0.47, 0.305, 0.285], [0.2, 0.57, 0.28, 0.25], [0.4, 0.68, 0.258, 0.19], [0.56, 0.765, 0.225, 0.145], [0.68, 0.8, 0.15, 0.1], [0.76, 0.81, 0.03, 0.03],
    ]
    const S: any[] = []
    const cx = -2.7, cy = 0.35, OR = 0.285
    for (let i = 0; i <= 62; i++) {
        const p = 1 - i / 62
        const ang = Math.PI / 2 + 0.25 + p * Math.PI * 2 * 2.05
        const R = lerp(OR, 0.03, Math.pow(p, 0.9))
        S.push({ u: cx + Math.cos(ang) * R, v: cy + Math.sin(ang) * R, rv: lerp(0.06, 0.014, Math.pow(p, 1.4)), rw: lerp(0.06, 0.014, Math.pow(p, 1.4)) })
    }
    const cr = new THREE.CatmullRomCurve3(ctrl.map((c) => new V(c[0], c[1], 0)), false, "centripetal")
    for (let i = 0; i <= 92; i++) {
        const p = cr.getPoint(i / 92)
        S.push({ u: p.x, v: p.y, rv: table(ctrl, p.x, 2), rw: table(ctrl, p.x, 3), body: true, u0: p.x })
    }
    let L = 0
    S.forEach((q, i) => { if (i) L += Math.hypot(q.u - S[i - 1].u, q.v - S[i - 1].v); q.l = L })
    const N = S.length, M = 24
    const bodyGeo = new THREE.BufferGeometry()
    const bPos = new Float32Array((N + 1) * (M + 1) * 3), bUv = new Float32Array((N + 1) * (M + 1) * 2)
    const idx: number[] = []
    for (let i = 0; i < N; i++)
        for (let j = 0; j <= M; j++) {
            const k = i * (M + 1) + j
            bUv[k * 2] = S[i].l / L
            bUv[k * 2 + 1] = 1 - Math.abs(j <= M / 2 ? j : M - j) / (M / 2)
            if (i < N - 1 && j < M) idx.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1)
        }
    bodyGeo.setAttribute("position", new THREE.BufferAttribute(bPos, 3))
    bodyGeo.setAttribute("uv", new THREE.BufferAttribute(bUv, 2))
    bodyGeo.setIndex(idx)
    const bodyTex = tex(bodyTexture(S, L))
    const skin = (o: any) => new THREE.MeshStandardMaterial({ roughness: 0.52, metalness: 0.08, ...o })
    const body = new THREE.Mesh(bodyGeo, skin({ map: bodyTex, bumpMap: bodyTex, bumpScale: 1.4, side: THREE.DoubleSide }))
    body.castShadow = body.receiveShadow = true; body.frustumCulled = false; igu.add(body)

    // ---- crista ----
    const crest: any[] = []
    S.forEach((q, i) => {
        if (!q.body || q.u < -2.15 || q.u > 0.56 || i % 2) return
        const t = (q.u + 2.15) / 2.75
        crest.push({ i, h: lerp(0.07, 0.36, Math.pow(t, 1.5)) * (q.u > 0.45 ? 0.72 : 1) })
    })
    const LV = 4, cPos = new Float32Array(crest.length * (LV * 4 + 1) * 3), cCol = new Float32Array(cPos.length), cIdx: number[] = []
    const colA = new THREE.Color("#5c7c48"), colB = new THREE.Color("#a59a58"), colG = new THREE.Color("#d7bb7c")
    crest.forEach((c, n) => {
        const o = n * (LV * 4 + 1)
        for (let l = 0; l < LV; l++) {
            for (let q = 0; q < 4; q++) {
                const a = o + l * 4 + q, b = o + l * 4 + ((q + 1) % 4)
                if (l < LV - 1) cIdx.push(a, b, a + 4, b, b + 4, a + 4)
                else cIdx.push(a, b, o + LV * 4)
                const cc = q % 2 ? colA.clone().lerp(colB, l / LV) : colG
                cc.toArray(cCol, a * 3)
            }
        }
        colG.toArray(cCol, (o + LV * 4) * 3)
    })
    const crestGeo = new THREE.BufferGeometry()
    crestGeo.setAttribute("position", new THREE.BufferAttribute(cPos, 3))
    crestGeo.setAttribute("color", new THREE.BufferAttribute(cCol, 3))
    crestGeo.setIndex(cIdx)
    const crestMesh = new THREE.Mesh(crestGeo, skin({ vertexColors: true, side: THREE.DoubleSide }))
    crestMesh.castShadow = true; crestMesh.frustumCulled = false; igu.add(crestMesh)

    // ---- cabeça (ilustração do manual projetada no volume) ----
    const HP = 1353, hx = (p: number) => (p - 440) / HP, hy = (p: number) => (480 - p) / HP
    const prof = [
        [292, 610, 690, 40], [300, 545, 735, 85], [330, 440, 776, 135], [400, 305, 808, 190], [478, 206, 820, 222], [545, 156, 806, 232],
        [600, 138, 786, 232], [650, 142, 757, 228], [760, 140, 692, 212], [880, 166, 624, 178], [985, 184, 567, 146], [1060, 208, 530, 126],
        [1130, 244, 492, 102], [1170, 284, 466, 78], [1190, 330, 436, 48], [1197, 372, 404, 14],
    ]
    const loft = (rows: any[], K: number, pow: number, pad = 0) => {
        const P: number[] = [], T: number[] = [], I: number[] = []
        rows.forEach((r: any, i: number) => {
            const mid = (r[1] + r[2]) / 2, h = (r[2] - r[1]) / 2
            for (let j = 0; j <= K; j++) {
                const f = (j / K) * Math.PI * 2, s = Math.sin(f)
                const X = r[0], Y = mid - Math.cos(f) * h
                P.push(hx(X), hy(Y), (Math.sign(s) * Math.pow(Math.abs(s), pow) * r[3]) / HP)
                const yy = mid - Math.cos(f) * Math.max(0, h - pad)
                T.push(X / 1296, 1 - yy / 1020)
                if (i < rows.length - 1 && j < K) { const k = i * (K + 1) + j; I.push(k, k + K + 1, k + 1, k + 1, k + K + 1, k + K + 2) }
            }
        })
        const g = new THREE.BufferGeometry()
        g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3))
        g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2))
        g.setIndex(I); g.computeVertexNormals()
        return g
    }
    const rows: any[] = []
    for (let i = 0; i <= 56; i++) {
        const x = 292 + (1197 - 292) * (0.5 - 0.5 * Math.cos((i / 56) * Math.PI))
        rows.push([x, table(prof, x, 1), table(prof, x, 2), table(prof, x, 3)])
    }
    const head = new THREE.Group(); igu.add(head)
    const headTex = tex(headImg || headTexture()), gain = headImg ? 1.55 : 1.15
    const headMat = skin({ color: new THREE.Color(gain, gain, gain), map: headTex, bumpMap: headTex, bumpScale: 1.6, side: THREE.DoubleSide })
    const skull = new THREE.Mesh(loft(rows, 40, 0.82, 5), headMat)
    skull.castShadow = skull.receiveShadow = true; head.add(skull)
    // papada
    const dw = [
        [306, 700, 800, 8], [330, 690, 905, 26], [400, 720, 985, 40], [520, 740, 1012, 46], [680, 690, 1014, 44], [790, 640, 996, 38],
        [870, 600, 905, 32], [905, 580, 850, 28], [950, 560, 775, 24], [1050, 510, 664, 18], [1110, 480, 560, 12], [1132, 470, 500, 4],
    ]
    const dr: any[] = []
    for (let i = 0; i <= 36; i++) { const x = 306 + ((1132 - 306) * i) / 36; dr.push([x, table(dw, x, 1), table(dw, x, 2), table(dw, x, 3)]) }
    const dewGeo = loft(dr, 20, 1, 4)
    const dewBase = dewGeo.attributes.position.array.slice()
    const dew = new THREE.Mesh(dewGeo, headMat); dew.castShadow = true; head.add(dew)
    const spikeMat = skin({ color: "#a8965a" })
    const cone = (x: number, y: number, z: number, r: number, h: number, rot: number, par = head) => {
        const g = new THREE.ConeGeometry(r, h, 8); g.translate(0, h / 2, 0); g.scale(1, 1, 0.5)
        const m = new THREE.Mesh(g, spikeMat); m.position.set(hx(x), hy(y), z); m.rotation.z = rot; m.castShadow = true; par.add(m); return m
    }
    ;[[1122, 512], [1108, 560], [1084, 608], [1056, 652], [1022, 694], [988, 734], [954, 776], [924, 820], [900, 862], [882, 900]].forEach((p, i) => cone(p[0] - 4, p[1], 0, 0.014, 0.062, -Math.PI * 0.62 - i * 0.035))
    cone(1072, 226, 0.02, 0.016, 0.052, -0.1); cone(1106, 246, -0.01, 0.014, 0.044, -0.25)
    ;[[560, 160, 0.06], [520, 172, 0.085], [480, 206, 0.12], [446, 246, 0.16], [414, 290, 0.2]].forEach((p) => cone(p[0], p[1] + 8, 0, 0.024, p[2], 0.75))
    // escudo da bochecha e narina em relevo
    ;[1, -1].forEach((sd) => {
        const shield = (px: number, py: number, rx: number, ry: number, z: number, d: number) => {
            const g = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2)
            g.rotateX(Math.PI / 2)
            const p = g.attributes.position, t = g.attributes.uv
            for (let i = 0; i < p.count; i++) {
                t.setXY(i, (px + p.getX(i) * rx) / 1296, 1 - (py - p.getY(i) * ry) / 1020)
                p.setXYZ(i, hx(px) + (p.getX(i) * rx) / HP, hy(py) + (p.getY(i) * ry) / HP, sd * (z + p.getZ(i) * d) / HP)
            }
            g.computeVertexNormals()
            const m = new THREE.Mesh(g, headMat); m.castShadow = true; head.add(m)
        }
        shield(495, 685, 100, 100, 150, 62)
        shield(512, 408, 40, 64, 218, 26)
        shield(1118, 300, 34, 38, 84, 24)
    })
    // olhos
    const eyeTex = (() => {
        const cv = document.createElement("canvas"); cv.width = cv.height = 256
        const g = cv.getContext("2d")!
        g.fillStyle = "#0f2419"; g.fillRect(0, 0, 256, 256)
        const gr = g.createRadialGradient(128, 128, 14, 128, 128, 62)
        gr.addColorStop(0, "#8a6a2f"); gr.addColorStop(0.55, "#d8ae5c"); gr.addColorStop(1, "#8f7a3c")
        g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 60, 0, 7); g.fill()
        g.strokeStyle = "#f0d596"; g.lineWidth = 5; g.stroke()
        g.fillStyle = "#0a160f"; g.beginPath(); g.ellipse(128, 128, 23, 31, 0, 0, 7); g.fill()
        g.fillStyle = "#fff7e2"; g.beginPath(); g.arc(112, 106, 11, 0, 7); g.fill()
        return tex(cv)
    })()
    const eyes = [1, -1].map((sd) => {
        const g = new THREE.Group(); g.position.set(hx(784), hy(256), (sd * 136) / HP); g.rotation.y = sd > 0 ? 0 : Math.PI
        g.rotation.x = -0.1
        const r = 80 / HP
        const bg = new THREE.SphereGeometry(r, 32, 24)
        const p = bg.attributes.position, t = bg.attributes.uv
        for (let i = 0; i < p.count; i++) t.setXY(i, 0.5 + (p.getX(i) / r) * 0.5, 0.5 + (p.getY(i) / r) * 0.5)
        const ball = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.12, metalness: 0 }))
        g.add(ball)
        const lidMat = skin({ color: "#48683f", side: THREE.DoubleSide })
        const up = new THREE.Group(), lo = new THREE.Group()
        const hemi = new THREE.SphereGeometry(r * 1.09, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2)
        const ring = new THREE.TorusGeometry(r * 1.09, r * 0.055, 8, 40); ring.rotateX(Math.PI / 2)
        const rm = new THREE.MeshStandardMaterial({ color: C.ouro, roughness: 0.4, metalness: 0.2 })
        up.add(new THREE.Mesh(hemi, lidMat), new THREE.Mesh(ring, rm))
        const low = new THREE.Mesh(hemi, lidMat); low.rotation.x = Math.PI; lo.add(low, new THREE.Mesh(ring, rm))
        g.add(up, lo); head.add(g)
        return { g, ball, up, lo, sd }
    })

    // ---- patas ----
    const limbTex = tex(limbTexture())
    const limbMat = skin({ map: limbTex, bumpMap: limbTex, bumpScale: 0.8 })
    const seg = (r0: number, r1: number) => {
        const pts: any[] = []
        for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i / 5) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)) }
        for (let i = 1; i < 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(lerp(r0, r1, t) * (1 + Math.sin(t * Math.PI) * 0.1), t)) }
        for (let i = 0; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * r1), 1 + Math.sin(a) * r1)) }
        const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), limbMat); m.castShadow = m.receiveShadow = true; igu.add(m); return m
    }
    const footMesh = () => {
        const g = new THREE.Group()
        const palm = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), limbMat); palm.scale.set(1.35, 0.62, 1); palm.castShadow = true; g.add(palm)
        const claw = skin({ color: "#b79f62" })
        ;[-0.78, -0.36, 0.02, 0.4, 0.95].forEach((a, i) => {
            const len = [0.13, 0.19, 0.22, 0.17, 0.1][i]
            const t = new THREE.Group(); t.rotation.y = a
            const q = new THREE.Mesh(new THREE.CapsuleGeometry(0.021, len, 4, 8), limbMat); q.rotation.z = Math.PI / 2; q.position.set(len / 2 + 0.03, 0, 0); q.castShadow = true
            const kn = new THREE.Mesh(new THREE.SphereGeometry(0.029, 8, 8), limbMat); kn.position.set(len * 0.55 + 0.03, 0.006, 0)
            const c = new THREE.ConeGeometry(0.017, 0.085, 8); c.rotateZ(-Math.PI / 2 - 0.45); const cm = new THREE.Mesh(c, claw); cm.position.set(len + 0.075, -0.012, 0); cm.castShadow = true
            t.add(q, kn, cm); g.add(t)
        })
        igu.add(g); return g
    }
    const legs = [
        { u: 0.02, v: 0.36, w: 0.22, rest: 0.2, front: true, a: 0.37, b: 0.35, sd: 1 },
        { u: 0.02, v: 0.36, w: 0.22, rest: 0.2, front: true, a: 0.37, b: 0.35, sd: -1 },
        { u: -1.12, v: 0.4, w: 0.2, rest: 0.1, front: false, a: 0.44, b: 0.42, sd: 1 },
        { u: -1.12, v: 0.4, w: 0.2, rest: 0.1, front: false, a: 0.44, b: 0.42, sd: -1 },
    ].map((l: any, i) => ({
        ...l, i,
        up: seg(l.front ? 0.115 : 0.16, l.front ? 0.075 : 0.095), lo: seg(l.front ? 0.078 : 0.098, 0.047), foot: footMesh(),
        pos: new V(), from: new V(), to: new V(), dir: new V(1, 0, 0), nor: new V(0, 1, 0), t: 1, set: false,
    }))

    // ---------- vegetação ----------
    let leaves: any[] = [], blades: any = null, bladeData: any[] = [], motes: any = null
    const leafGeo = (() => {
        const P: number[] = [], T: number[] = [], I: number[] = [], A = 14, B = 8
        for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
            const t = i / A, q = (j / B) * 2 - 1, w = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.82)), 0.9) * 0.3
            P.push(q * w, t, -Math.abs(q) * w * 0.35 - t * t * 0.28 + Math.sin(t * 3) * 0.05)
            T.push(0.5 + q * 0.5 * Math.max(0.25, w / 0.3), t)
            if (i < A && j < B) { const k = i * (B + 1) + j; I.push(k, k + 1, k + B + 1, k + 1, k + B + 2, k + B + 1) }
        }
        const g = new THREE.BufferGeometry()
        g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2))
        g.setIndex(I); g.computeVertexNormals(); return g
    })()
    const leafMats = [
        ["#2f5638", "#3d6a42", "#bf9b5e"], ["#27492f", "#34603c", "#8fae6e"], ["#6f8f4c", "#8aa85c", "#f0dca4"], ["#1c3b29", "#234830", "#33603f"],
    ].map((c) => new THREE.MeshStandardMaterial({ map: tex(leafTexture(c[0], c[1], c[2])), roughness: 0.6, side: THREE.DoubleSide }))
    const gold = new THREE.MeshBasicMaterial({ color: C.ouro, transparent: true, opacity: 0.22, fog: false })
    const barkTex = tex(barkTexture()); barkTex.wrapS = barkTex.wrapT = THREE.RepeatWrapping
    const barkMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.74, 0.76, 0.74), map: barkTex, bumpMap: barkTex, bumpScale: 2, roughness: 0.85 })
    const pt = { x: 0, y: 0, a: 0 }, pt2 = { x: 0, y: 0, a: 0 }

    function addLeaf(x: number, y: number, z: number, size: number, rz: number, ry: number, mat: number, s = -1) {
        const m = new THREE.Mesh(leafGeo, leafMats[mat]); m.position.set(x, y, z); m.scale.setScalar(size); m.rotation.set(0, ry, rz)
        m.castShadow = z > -1; m.receiveShadow = true; plants.add(m)
        leaves.push({ m, rz, ry, ph: x * 1.7 + y, s, kick: 0, vel: 0, amp: z < -2 ? 0.035 : 0.055 })
    }
    function buildPlants() {
        plants.traverse((o: any) => { if (o.geometry && o.geometry !== leafGeo) o.geometry.dispose() })
        plants.clear(); leaves = []
        const r = rng(21)
        // raiz e galho
        const P: number[] = [], T: number[] = [], I: number[] = [], K = 20
        let n = 0
        for (let s = 0; s <= path.total; s += 0.16, n++) {
            path.at(s, pt); const q = path.rad(s), nx = -Math.sin(pt.a), ny = Math.cos(pt.a)
            for (let j = 0; j <= K; j++) {
                const f = (j / K) * Math.PI * 2, rr = q * (1 + 0.05 * Math.sin(s * 2.1 + j) + 0.04 * Math.sin(f * 3 + s))
                const c = -q + Math.cos(f) * (j === 0 || j === K ? q : rr)
                P.push(pt.x + nx * c, pt.y + ny * c, Math.sin(f) * rr); T.push(s / 4, (j / K) * 2)
                if (j < K) { const k = n * (K + 1) + j; I.push(k, k + 1, k + K + 1, k + 1, k + K + 2, k + K + 1) }
            }
        }
        const last = (n - 1) * (K + 1)
        const g = new THREE.BufferGeometry()
        g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2))
        g.setIndex(I.filter((_, i) => I[Math.floor(i / 6) * 6] < last)); g.computeVertexNormals()
        const trunk = new THREE.Mesh(g, barkMat); trunk.castShadow = trunk.receiveShadow = true; plants.add(trunk)
        // cipó fino enrolado
        const vp: any[] = []
        for (let s = path.sArc - 5; s < path.total; s += 0.25) {
            path.at(s, pt); const q = path.rad(s) * 1.06, f = s * 1.15, nx = -Math.sin(pt.a), ny = Math.cos(pt.a)
            const c = -path.rad(s) + Math.cos(f) * q; vp.push(new V(pt.x + nx * c, pt.y + ny * c, Math.sin(f) * q))
        }
        const vine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vp), vp.length * 3, U * 0.032, 7), new THREE.MeshStandardMaterial({ color: "#6b8a4b", roughness: 0.6 }))
        vine.castShadow = vine.receiveShadow = true; plants.add(vine)
        // aros finos, como no selo
        if (!narrow) [0.99, 1.035].forEach((k) => {
            const t = new THREE.Mesh(new THREE.TorusGeometry(path.R1 * k + 1.1, k > 1 ? 0.012 : 0.02, 6, 220), gold); t.position.set(path.x1, path.gy + path.R1, -3.4); plants.add(t)
        })
        // folhas do galho (lado de fora)
        for (let s = path.sArc + 0.4, i = 0; s < path.sOfX(W / 2 + 2); s += U * (0.28 + r() * 0.16), i++) {
            path.at(s, pt); const q = path.rad(s), nx = Math.sin(pt.a), ny = -Math.cos(pt.a), z = (r() - 0.45) * q * 2
            addLeaf(pt.x + nx * q * 1.8, pt.y + ny * q * 1.8, z, U * (0.5 + r() * 0.42), pt.a - Math.PI / 2 - 1.15 - r() * 0.9, (r() - 0.5) * 1.1, i % 5 === 3 ? 2 : i % 2, s)
        }
        // folhagem do fundo
        const bg = narrow ? 7 : 13
        for (let i = 0; i < bg; i++) {
            const x = lerp(narrow ? -W * 0.5 : -W * 0.06, W * 0.72, (i + r() * 0.7) / bg), z = -3.5 - r() * 4
            addLeaf(x, -5.6 - r() * 0.8, z, (narrow ? 3.4 : 5) + r() * 3.4, (r() - 0.5) * 1.3, (r() - 0.5) * 0.9, 3)
        }
        for (let i = 0; i < (narrow ? 3 : 6); i++) addLeaf(W * 0.62 + r() * 1.2, narrow ? lerp(-3.4, -0.4, i / 2) : lerp(-2, 5.6, i / 5), -2.5 - r() * 2.5, 3 + r() * 1.8, 1.2 + r() * 0.9, r() * 0.6, 3)
        // primeiro plano
        if (!narrow) { addLeaf(W * 0.5 + 0.2, -5.5, 2.2, 3.1, 0.55, 0.3, 1); addLeaf(W * 0.5 - 1.6, -5.9, 2.4, 2.5, -0.15, -0.3, 0) }
        // relva em dentes, como no padrão da marca
        const cnt = Math.round(W * 13); bladeData = []
        const bg2 = new THREE.ConeGeometry(0.07, 1, 4); bg2.translate(0, 0.5, 0); bg2.scale(1, 1, 0.4)
        blades = new THREE.InstancedMesh(bg2, new THREE.MeshStandardMaterial({ roughness: 0.7 }), cnt)
        const cc = new THREE.Color(), pal = ["#23452f", "#2f5a3b", "#3f6b42", "#587a48"]
        for (let i = 0; i < cnt; i++) {
            const front = r() < 0.5
            const d = { x: (r() - 0.5) * (W + 3), y: path.gy - U * 0.62 - (front ? 0.35 : 0), z: front ? U * 0.42 + r() * 0.8 : -U * 0.45 - r() * 1.6, h: (front ? 0.5 : 0.9) + r() * (front ? 0.75 : 1.3), r: (r() - 0.5) * 0.5, ph: r() * 6 }
            bladeData.push(d); blades.setColorAt(i, cc.set(r() < 0.06 ? "#bf9b5e" : pal[(r() * 4) | 0]))
        }
        blades.receiveShadow = true; plants.add(blades)
        // pólen
        const mp = new Float32Array(38 * 3)
        for (let i = 0; i < 38; i++) { mp[i * 3] = lerp(narrow ? -0.5 : -0.15, 0.55, r()) * W; mp[i * 3 + 1] = (r() - 0.5) * 11; mp[i * 3 + 2] = -3 + r() * 5 }
        const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.BufferAttribute(mp, 3))
        const dot = document.createElement("canvas"); dot.width = dot.height = 32
        const dg = dot.getContext("2d")!, gr = dg.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "#fff"); gr.addColorStop(0.35, "rgba(255,255,255,.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); dg.fillStyle = gr; dg.fillRect(0, 0, 32, 32)
        motes = new THREE.Points(mg, new THREE.PointsMaterial({ color: 0xe6c987, map: tex(dot), size: 0.11, transparent: true, opacity: 0.75, depthWrite: false, fog: false })); plants.add(motes)
    }

    // ---------- estado ----------
    const st: any = {
        s: 0, vs: 0, yaw: 0, face: 1, mode: "walk", t: 0, dipF: 0, dipA: 0, hp: 0, hy: 0, open: 0.55, blink: 2, lidN: 0, run: 0, gait: 0,
        fx: 0, fy: 0, fvx: 0, fvy: 0, rot: 0, rot0: 0, rotV: 0, free: 0, curl: 0, still: 0, shake: 0, cool: 3, time: 0, squash: 0, auto: true, autoT: 0, autoS: 0, pSince: 99,
    }
    const ptr = { x: 2, y: 0, px: 0, py: 0, sp: 0, dir: 0, flips: 0 }

    // corpo -> mundo: ao longo do caminho (A) ou solto no ar (B)
    const bend = (u: number, v: number, w: number, o: any) => {
        if (u > 0) {
            const k = smooth(u / 0.58), p = st.hp * 0.42 * k, y = st.hy * 0.4 * k
            const du = u - 0.02, dv = v - 0.47, cp = Math.cos(p), sp = Math.sin(p)
            let a = du * cp - dv * sp; const b = du * sp + dv * cp
            const cyw = Math.cos(y), syw = Math.sin(y); const a2 = a * cyw + w * syw, w2 = -a * syw + w * cyw
            o.u = 0.02 + a2; o.v = 0.47 + b; o.w = w2
        } else { o.u = u; o.v = v; o.w = w }
        if (o.u < -1.4) {
            const k = Math.min(2, -1.4 - o.u), q = k * k
            o.v += q * (0.05 * Math.sin(st.time * 1.3) + 0.02 + st.run * 0.03); o.w += q * (0.16 * Math.sin(st.time * 0.9) - st.vs * 0.02)
        }
        const wave = Math.sin(o.u * 2.6 - st.gait * 2) * 0.05 * st.run
        o.w += wave * (o.u < 0 ? 1 : 0.4)
        const f = smooth((o.u + 1.25) / 1.3)
        o.v += ((st.dipF * f + st.dipA * (1 - f)) - st.squash * 0.16) * smooth((o.u + 2.3) / 0.95)
        return o
    }
    const tmp = { u: 0, v: 0, w: 0 }
    function map(u: number, v: number, w: number, out: any) {
        const cyw = Math.cos(st.yaw), syw = Math.sin(st.yaw)
        const along = (u + 0.45) * cyw - w * syw, z = ((u + 0.45) * syw + w * cyw) * U
        let ax = 0, ay = 0
        if (st.free < 1) {
            path.at(st.s + (along - 0.45) * U, pt2)
            ax = pt2.x - Math.sin(pt2.a) * v * U; ay = pt2.y + Math.cos(pt2.a) * v * U
        }
        if (st.free > 0) {
            let lx = along * U, ly = (v - 0.4) * U
            const k = st.curl / U
            if (Math.abs(k) > 0.001) { const a = lx * k, R = 1 / k; const rr = R - ly; lx = Math.sin(a) * rr; ly = R - Math.cos(a) * rr }
            const c = Math.cos(st.rot), s = Math.sin(st.rot)
            const bx = st.fx + lx * c - ly * s, by = st.fy + lx * s + ly * c
            ax = lerp(ax, bx, st.free); ay = lerp(ay, by, st.free)
        }
        out.x = ax; out.y = ay; out.z = z; return out
    }
    const P0 = new V(), P1 = new V(), P2 = new V(), P3 = new V(), X = new V(), Y = new V(), Z = new V(), mat4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), up = new V(0, 1, 0)

    function updateBody() {
        let k = 0
        const c: any[] = S.map((q) => ({ ...bend(q.u, q.v, 0, tmp) }))
        const breathe = 1 + Math.sin(st.time * 1.9) * 0.018
        const fr: any[] = []
        for (let i = 0; i < N; i++) {
            const a = c[Math.max(0, i - 1)], b = c[Math.min(N - 1, i + 1)]
            let tu = b.u - a.u, tv = b.v - a.v, tw = b.w - a.w; const tl = Math.hypot(tu, tv, tw) || 1; tu /= tl; tv /= tl; tw /= tl
            const dl = Math.hypot(tu, tv) || 1, du = -tv / dl, dv = tu / dl
            // lateral = T x D
            const lu = -tw * dv, lv = tw * du, lw = tu * dv - tv * du
            const q = S[i], bodyK = q.body && q.u > -1.2 && q.u < 0.1 ? breathe : 1
            fr.push({ du, dv, tu, tv, tw })
            for (let j = 0; j <= M; j++, k++) {
                const f = (j / M) * Math.PI * 2, cs = Math.cos(f), sn = Math.sin(f)
                const A = cs * q.rv * (cs < 0 ? 0.94 : 1) * bodyK * (1 - st.squash * 0.18), B = sn * q.rw * bodyK * (1 + st.squash * 0.2)
                map(c[i].u + du * A + lu * B, c[i].v + dv * A + lv * B, c[i].w + lw * B, P0)
                bPos[k * 3] = P0.x; bPos[k * 3 + 1] = P0.y; bPos[k * 3 + 2] = P0.z
            }
        }
        bodyGeo.attributes.position.needsUpdate = true; bodyGeo.computeVertexNormals()
        // costura do dorso
        const nn = bodyGeo.attributes.normal.array
        for (let i = 0; i < N; i++) { const a = i * (M + 1) * 3, b = a + M * 3; for (let q = 0; q < 3; q++) { const m = (nn[a + q] + nn[b + q]) / 2; nn[a + q] = nn[b + q] = m } }
        // crista
        let o = 0
        crest.forEach((cq, n) => {
            const i = cq.i, f = fr[i], q = S[i], cc = c[i]
            const h = cq.h * (1 + 0.05 * Math.sin(st.time * 2.2 + n * 0.4)), lean = 0.5 + st.run * 0.22
            for (let l = 0; l <= LV; l++) {
                const t = l / LV, up2 = q.rv * 0.9 + h * Math.sin(t * 1.25) * 1.02, back = h * lean * t * t * 1.5, wd = 0.036 * (1 - t) * (0.5 + cq.h * 2.2)
                const bu = cc.u + f.du * up2 - f.tu * back, bv = cc.v + f.dv * up2 - f.tv * back
                if (l === LV) { map(bu, bv, cc.w, P0); cPos[o++] = P0.x; cPos[o++] = P0.y; cPos[o++] = P0.z }
                else for (let s = 0; s < 4; s++) {
                    const fw = s === 0 ? 1 : s === 2 ? -1 : 0, sd = s === 1 ? 1 : s === 3 ? -1 : 0
                    map(bu + f.tu * fw * wd * 1.5, bv + f.tv * fw * wd * 1.5, cc.w + sd * wd * 0.55, P0)
                    cPos[o++] = P0.x; cPos[o++] = P0.y; cPos[o++] = P0.z
                }
            }
        })
        crestGeo.attributes.position.needsUpdate = true; crestGeo.computeVertexNormals()
    }
    const headPos = new V()
    function updateHead(dt: number) {
        const A = { ...bend(0.56, 0.742, 0, tmp) }, B = { ...bend(0.62, 0.742, 0, tmp) }, D = { ...bend(0.56, 0.802, 0, tmp) }
        map(A.u, A.v, A.w, P0); map(B.u, B.v, B.w, P1); map(D.u, D.v, D.w, P2)
        X.subVectors(P1, P0).normalize(); Y.subVectors(P2, P0); Y.addScaledVector(X, -Y.dot(X)).normalize(); Z.crossVectors(X, Y)
        mat4.makeBasis(X, Y, Z); head.position.copy(P0); head.quaternion.setFromRotationMatrix(mat4)
        q0.setFromAxisAngle(P3.set(0, 1, 0), st.hy * 0.6); head.quaternion.multiply(q0)
        q0.setFromAxisAngle(P3.set(0, 0, 1), st.hp * 0.58 - 0.04); head.quaternion.multiply(q0)
        q0.setFromAxisAngle(P3.set(1, 0, 0), Math.sin(st.time * 26) * 0.28 * st.shake); head.quaternion.multiply(q0)
        head.scale.setScalar(U); headPos.copy(P0)
        // papada balança
        const p = dewGeo.attributes.position.array, sw = Math.sin(st.time * 2.4) * 0.018 + clamp(-st.vs * 0.012, -0.05, 0.05) + st.shake * Math.sin(st.time * 24) * 0.06
        for (let i = 0; i < p.length; i += 3) { const d = Math.max(0, -dewBase[i + 1] - 0.12); p[i + 2] = dewBase[i + 2] + sw * d * 3.2; p[i] = dewBase[i] + sw * d * 0.8 }
        dewGeo.attributes.position.needsUpdate = true
        // olhos
        head.updateMatrixWorld(true)
        eyes.forEach((e) => {
            P1.set(ptr.x, ptr.y, 5); e.g.worldToLocal(P1)
            const ry = clamp(Math.atan2(P1.x, Math.max(0.05, Math.abs(P1.z))), -0.62, 0.62), rx = clamp(-Math.atan2(P1.y, Math.hypot(P1.x, P1.z)), -0.42, 0.42)
            e.ball.rotation.y = damp(e.ball.rotation.y, ry, 12, dt); e.ball.rotation.x = damp(e.ball.rotation.x, rx, 12, dt)
            const op = st.open * (1 - st.lidN)
            e.up.rotation.x = lerp(0.72, -0.86, op); e.lo.rotation.x = lerp(0.55, 0.62, op)
        })
    }
    const hip = new V(), kn = new V(), d = new V(), pole = new V(), tgt = new V(), nrm = new V()
    const place = (m: any, a: any, b: any, r: number) => {
        d.subVectors(b, a); const l = d.length() || 0.001; m.position.copy(a); m.quaternion.setFromUnitVectors(up, d.divideScalar(l)); m.scale.set(U * r, l, U * r)
    }
    function surface(u: number, w: number, out: any, nor: any) {
        const cyw = Math.cos(st.yaw), syw = Math.sin(st.yaw)
        const s = st.s + (u * cyw - w * syw + (cyw - 1) * 0.45) * U, z = ((u + 0.45) * syw + w * cyw) * U, r = path.rad(s)
        path.at(s, pt2); const zz = clamp(z, -r * 0.96, r * 0.96), c = Math.sqrt(r * r - zz * zz)
        const nx = -Math.sin(pt2.a), ny = Math.cos(pt2.a), h = c - r
        out.set(pt2.x + nx * h, pt2.y + ny * h, zz); nor.set((nx * c) / r, (ny * c) / r, zz / r)
        return out
    }
    function updateLegs(dt: number) {
        const air = st.mode === "fall" || st.free > 0.35
        legs.forEach((l: any) => {
            const b = { ...bend(l.u, l.v, l.w * l.sd, tmp) }
            map(b.u, b.v, b.w, hip)
            const lead = clamp(st.vs * 0.05 * Math.cos(st.yaw), -0.2, 0.2)
            if (air) {
                const k = Math.sin(st.time * 19 + l.i * 1.9) * 0.16
                map(b.u + (l.front ? 0.3 : -0.16) + k, b.v - 0.34 + Math.cos(st.time * 17 + l.i) * 0.12, b.w + l.sd * 0.3, tgt)
                l.pos.lerp(tgt, 1 - Math.exp(-14 * dt)); l.t = 1; l.set = false
                map(b.u, b.v + 1, b.w, nrm); nrm.sub(hip).normalize(); l.nor.lerp(nrm, 0.2)
            } else {
                surface(l.u + l.rest + lead, l.sd * 0.34, tgt, nrm)
                if (!l.set) { l.pos.copy(tgt); l.set = true; l.t = 1 }
                const dist = l.pos.distanceTo(tgt), pair = legs[[3, 2, 1, 0][l.i]], other = legs[[1, 0, 3, 2][l.i]]
                const slip = st.mode === "trip" && l.i === 0
                if (l.t >= 1 && (dist > U * 0.3 || (st.still > 0.35 && dist > U * 0.09)) && other.t >= 1) { l.t = 0; l.from.copy(l.pos); if (pair.t >= 1 && pair.pos.distanceTo(tgt) > 0) pair.want = true }
                if (l.want) { l.want = false; if (l.t >= 1) { l.t = 0; l.from.copy(l.pos) } }
                if (l.t < 1) {
                    l.t = Math.min(1, l.t + dt * (5.5 + Math.abs(st.vs) * 0.9)); const e = smooth(l.t)
                    surface(l.u + l.rest + lead * 2.4, l.sd * 0.34, l.to, nrm)
                    l.pos.lerpVectors(l.from, l.to, e).addScaledVector(nrm, Math.sin(Math.PI * l.t) * U * 0.17)
                }
                if (slip) { surface(l.u + l.rest + 0.42 * Math.sin(Math.min(1, st.t / 0.35) * 1.57), l.sd * 0.4, tgt, nrm); l.pos.lerp(tgt, 1 - Math.exp(-12 * dt)); l.t = 1 }
                l.nor.lerp(nrm, 1 - Math.exp(-12 * dt)).normalize()
            }
            // IK de dois ossos
            const A = l.a * U, B = l.b * U
            tgt.copy(l.pos).addScaledVector(l.nor, U * 0.05)
            d.subVectors(tgt, hip); let D = d.length(); if (D > (A + B) * 0.985) { D = (A + B) * 0.985; tgt.copy(hip).addScaledVector(d.normalize(), D) } else d.normalize()
            D = Math.max(D, 0.05)
            map(b.u + (l.front ? -0.5 : 0.42), b.v + (l.front ? 0.12 : 0.3), b.w + l.sd * 0.62, pole); pole.sub(hip); pole.addScaledVector(d, -pole.dot(d)).normalize()
            const x = clamp((A * A - B * B + D * D) / (2 * D), -A, A), y = Math.sqrt(Math.max(0, A * A - x * x))
            kn.copy(hip).addScaledVector(d, x).addScaledVector(pole, y)
            const dd = d.clone(); place(l.up, hip, kn, 1); place(l.lo, kn, tgt, 1); d.copy(dd)
            // pé
            map(b.u + 0.4, b.v, b.w + l.sd * 0.1, X); map(b.u, b.v, b.w, Z); X.sub(Z); Y.copy(l.nor); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y)
            mat4.makeBasis(X, Y, Z); q1.setFromRotationMatrix(mat4); l.foot.quaternion.slerp(q1, 1 - Math.exp(-16 * dt)); l.foot.position.copy(tgt).addScaledVector(l.nor, -U * 0.015); l.foot.scale.setScalar(U)
        })
    }

    function fall() {
        if (st.mode === "fall" || st.mode === "daze") return
        map(-0.45, 0.4, 0, P0)
        path.at(st.s - 0.45 * U, pt)
        st.mode = "fall"; st.t = 0; st.fx = P0.x; st.fy = P0.y; st.rot = pt.a
        const ground = pt.a < 0.3
        st.fvx = ground ? 0 : narrow ? -1.6 : -4.4; st.fvy = ground ? 7 : 4.2
        st.spin = ground ? -Math.PI * 2 : -pt.a + (opt.flip ? 0 : Math.PI * 2)
        st.rot0 = pt.a
        leaves.forEach((l) => { if (l.s >= 0 && Math.abs(l.s - st.s) < U * 1.6) l.vel += (Math.random() - 0.5) * 9 })
    }
    function trip() { if (st.mode === "walk") { st.mode = "trip"; st.t = 0 } }

    const G = -19
    let limit = 0
    const findLimit = () => {
        // até onde ela sobe sem a cabeça sair do quadro
        for (let s = path.sArc; s < path.total; s += 0.1) {
            path.at(s + U * 0.6, pt)
            const hx2 = pt.x - Math.sin(pt.a) * U * 0.74, hy2 = pt.y + Math.cos(pt.a) * U * 0.74
            if (hy2 > (narrow ? path.topY : 5 - U * 0.42) || hx2 > W / 2 - U * 0.62) return s
        }
        return path.total - 4
    }
    let lastTarget = 0
    function update(dt: number) {
        st.time += dt; st.t += dt; st.cool -= dt; st.pSince += dt
        ptr.sp *= Math.exp(-3 * dt); ptr.flips *= Math.exp(-1.6 * dt)
        st.free = damp(st.free, st.mode === "fall" ? 1 : 0, st.mode === "fall" ? 14 : 12, dt); if (st.free < 0.004) st.free = 0
        const sLo = path.sOfX(-W / 2) + U * (narrow ? 1.3 : 1.5), sHi = limit
        // alvo
        let aim = ptr.x, aimY = ptr.y
        if (st.pSince > 7 || st.auto) {
            st.autoT -= dt
            if (st.autoT < 0) { st.autoT = 4 + Math.random() * 4; st.autoS = lerp(path.sArc + (narrow ? 0.5 : 1.5), sHi, 0.15 + Math.random() * 0.75) }
            path.at(st.autoS, pt); const k = 1 - Math.exp(-1.5 * dt)
            ptr.x = lerp(ptr.x, pt.x - 1 + Math.sin(st.time * 0.5) * 2, k); ptr.y = lerp(ptr.y, pt.y + 1.6 + Math.sin(st.time * 0.7) * 1.2, k); aim = ptr.x; aimY = ptr.y
        }
        const near = path.closest(aim, aimY, sLo, sHi)
        const want = clamp(near - st.face * U * 0.62, sLo, sHi), err = want - st.s
        if (st.mode === "walk") {
            // vira quando o alvo fica para trás
            if (err * st.face < -U * 0.62) st.face = -st.face
            const turning = Math.abs(st.yaw - (st.face > 0 ? 0 : Math.PI)) > 0.5
            const top = opt.speed * (turning ? 0.15 : 1)
            let v = Math.abs(err) < U * 0.14 ? 0 : clamp(err * 1.9, -top, top)
            if (v * st.face < 0 && Math.abs(err) < U * 0.6) v *= 0.35
            st.vs = damp(st.vs, v, 6, dt)
            st.s = clamp(st.s + st.vs * dt, sLo - 8, sHi)
            path.at(st.s, pt)
            if (st.cool < 0 && opt.clumsy > 0) {
                const fast = Math.abs(st.vs) > opt.speed * 0.72
                if (pt.a > 0.5 && ptr.flips > 5.5) { st.cool = 5; fall() }
                else if (fast && Math.random() < dt * 0.42 * opt.clumsy) { st.cool = 4.5; if (pt.a > 0.75 && Math.random() < 0.45) fall(); else trip() }
            }
        } else if (st.mode === "trip") {
            st.vs = damp(st.vs, st.face * opt.speed * 0.22 * Math.max(0, 1 - st.t * 2), 8, dt); st.s = clamp(st.s + st.vs * dt, sLo - 8, sHi)
            const k = st.t / 1.15; st.dipF = -0.24 * Math.sin(Math.PI * clamp(k * 1.25, 0, 1)); st.dipA = 0.16 * Math.sin(Math.PI * clamp(k * 1.5, 0, 1))
            if (st.t > 1.15) { st.mode = "walk" }
        } else if (st.mode === "fall") {
            st.vs = damp(st.vs, 0, 4, dt); st.fvy += G * dt; st.fx += st.fvx * dt; st.fy += st.fvy * dt
            st.fx = Math.max(st.fx, narrow ? -W * 0.2 : -W * 0.12)
            const floor = path.gy + 0.4 * U
            const T = (st.fvy0 ?? 0, st.t)
            // rotação termina de pé quando chega ao chão
            const remain = Math.max(0.02, (st.fvy + Math.sqrt(Math.max(0, st.fvy * st.fvy - 2 * G * (st.fy - floor)))) / -G), p = T / (T + remain)
            st.rot = st.rot0 + st.spin * smooth(p); st.curl = damp(st.curl, 0.42 * Math.sin(Math.PI * clamp(p, 0, 1)), 10, dt)
            if (st.fy <= floor && st.t > 0.12) {
                st.mode = "daze"; st.t = 0; st.curl = 0; st.squash = 1; st.rot = 0; st.fy = floor
                st.s = path.sOfX(st.fx) + (st.face > 0 ? 0.45 * U : 0.45 * U); legs.forEach((l: any) => (l.set = false))
                blades.userData.kick = 1
            }
        } else if (st.mode === "daze") {
            st.vs = 0; st.shake = st.t > 0.75 && st.t < 1.5 ? Math.sin(((st.t - 0.75) / 0.75) * Math.PI) : 0
            if (st.t > 1.75) { st.mode = "walk"; st.cool = 5; st.shake = 0 }
        }
        if (st.mode !== "trip") { st.dipF = damp(st.dipF, st.mode === "daze" ? -0.16 * Math.max(0, 1 - st.t * 0.7) : Math.abs(Math.sin(st.gait)) * 0.03 * st.run, 8, dt); st.dipA = damp(st.dipA, st.mode === "daze" ? -0.15 * Math.max(0, 1 - st.t * 0.7) : 0, 8, dt) }
        st.squash = damp(st.squash, 0, 7, dt)
        st.yaw = damp(st.yaw, st.face > 0 ? 0 : Math.PI, 5.2, dt)
        st.run = damp(st.run, clamp(Math.abs(st.vs) / opt.speed, 0, 1), 8, dt); st.gait += Math.abs(st.vs) * dt * (2.6 / U) * 1.6
        st.still = Math.abs(st.vs) < 0.25 ? st.still + dt : 0

        // cabeça olha para o cursor
        const H0 = headPos
        const ay = (path.at(st.s, pt), st.free > 0.5 ? st.rot : pt.a), dx = ptr.x - H0.x, dy = ptr.y - H0.y - U * 0.1
        const lx = (dx * Math.cos(ay) + dy * Math.sin(ay)) * (Math.cos(st.yaw) < 0 ? -1 : 1), ly = -dx * Math.sin(ay) + dy * Math.cos(ay)
        let ty = -Math.atan2(4.2, Math.max(lx, -6) + 2.4) * 0.95, tp = Math.atan2(ly, Math.abs(lx) + 3.2) * 0.95
        ty = clamp(ty + 0.16, -1.5, 0.2) * (Math.cos(st.yaw) < 0 ? -1 : 1)
        if (st.mode === "fall") { ty = Math.sin(st.time * 9) * 0.5; tp = 0.3 }
        if (st.mode === "trip") tp = -0.62 * Math.sin(Math.PI * clamp(st.t / 0.9, 0, 1))
        if (st.mode === "daze" && st.t < 0.8) { tp = -0.45; ty *= 0.4 }
        st.hy = damp(st.hy, ty, 5, dt); st.hp = damp(st.hp, clamp(tp, -0.62, 0.75), 5, dt)
        // pálpebras
        st.blink -= dt; if (st.blink < 0) { st.blink = 2.4 + Math.random() * 3.6 }
        const bl = st.blink < 0.16 ? Math.sin((st.blink / 0.16) * Math.PI) : 0
        st.lidN = Math.max(bl, st.mode === "daze" ? clamp(1 - st.t * 0.8, 0, 1) : 0)
        st.open = damp(st.open, st.mode === "fall" || st.mode === "trip" ? 1 : 0.5 + st.run * 0.22, 9, dt)

        // folhas
        leaves.forEach((l) => {
            if (l.s >= 0 && Math.abs(l.s - st.s + 0.4 * U) < U * 0.9) l.vel += Math.sin(st.time * 11 + l.ph) * st.run * 14 * dt
            l.vel += -l.kick * 60 * dt; l.vel *= Math.exp(-4 * dt); l.kick += l.vel * dt
            l.m.rotation.z = l.rz + Math.sin(st.time * 0.9 + l.ph) * l.amp + l.kick; l.m.rotation.x = Math.sin(st.time * 0.7 + l.ph * 1.3) * l.amp
        })
        const kk = (blades.userData.kick = (blades.userData.kick || 0) * Math.exp(-2.6 * dt))
        const E = new THREE.Object3D()
        bladeData.forEach((b, i) => {
            const dxx = b.x - st.fx, push = kk * Math.exp(-dxx * dxx * 0.12) * Math.sin(st.time * 16 - Math.abs(dxx) * 2)
            const near2 = clamp(1 - Math.abs(b.x - ptr.x) / 1.6, 0, 1) * clamp(1 - Math.abs(ptr.y - path.gy) / 2.4, 0, 1) * Math.sign(b.x - ptr.x) * -0.5
            E.position.set(b.x, b.y, b.z); E.rotation.set(0, b.ph, b.r + Math.sin(st.time * 1.2 + b.x * 0.8 + b.ph * 0.2) * 0.07 + push * 0.5 + near2); E.scale.set(1.25, b.h, 1.25); E.updateMatrix(); blades.setMatrixAt(i, E.matrix)
        })
        blades.instanceMatrix.needsUpdate = true
        const mp = motes.geometry.attributes.position.array
        for (let i = 0; i < mp.length; i += 3) { mp[i + 1] += dt * 0.12; mp[i] += Math.sin(st.time * 0.4 + i) * dt * 0.1; if (mp[i + 1] > 5.6) mp[i + 1] = -5.4 }
        motes.geometry.attributes.position.needsUpdate = true
        world.rotation.y = damp(world.rotation.y, (ptr.x / W) * 0.07, 2.5, dt); world.rotation.x = damp(world.rotation.x, (-ptr.y / 10) * 0.035, 2.5, dt)
        updateBody(); updateHead(dt); updateLegs(dt)
    }

    function resize(w: number, h: number, dpr: number) {
        renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
        const nW = (10 * w) / h, nn = w / h < 0.95, first = !path
        const changed = first || Math.abs(nW - W) > 0.25
        W = nW; narrow = nn
        if (changed) {
            U = (narrow ? clamp(W * 0.3, 1.15, 1.9) : clamp(W * 0.168, 2.1, 3.05)) * opt.size
            path = buildPath(W, U, narrow); limit = findLimit(); buildPlants()
            st.s = first ? path.sOfX(narrow ? -W * 0.5 : -W * 0.12) : clamp(st.s, 0, path.total - 4)
            legs.forEach((l: any) => (l.set = false))
        }
    }
    const pointer = (nx: number, ny: number, real: boolean) => {
        const x = (nx * W) / 2, y = ny * 5
        const dx = x - ptr.x
        if (real) { const sg = Math.sign(dx); if (Math.abs(dx) > 0.35 && sg !== ptr.dir) { ptr.flips += 1; ptr.dir = sg } st.auto = false; st.pSince = 0 }
        ptr.x = x; ptr.y = y
    }
    const hit = (nx: number, ny: number) => {
        const x = (nx * W) / 2, y = ny * 5
        for (const u of [0.95, 0.6, 0.2, -0.2, -0.6, -1, -1.4]) { map(u, 0.45, 0, P0); if (Math.hypot(P0.x - x, P0.y - y) < U * 0.36) return true }
        return false
    }
    const dispose = () => {
        scene.traverse((o: any) => { o.geometry?.dispose?.(); const m = o.material; if (m) [].concat(m).forEach((q: any) => { q.map?.dispose?.(); q.dispose?.() }) })
        renderer.dispose()
    }
    return { resize, update, render: () => renderer.render(scene, camera), pointer, hit, fall, trip, dispose, st, ptr, opt, get path() { return path }, get U() { return U } }
}

// ---------- componente ----------
interface Props {
    size: number; speed: number; clumsy: number; clickFall: boolean; label: string; art?: { src?: string }; style?: React.CSSProperties
}

/**
 * Iguana viva
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function IguanaViva(props: Props) {
    const { size = 1, speed = 7.5, clumsy = 1, clickFall = true, label = "Iguana, mascote da LADA", art, style } = props
    const root = React.useRef<HTMLDivElement>(null)
    const canvas = React.useRef<HTMLCanvasElement>(null)
    const opt = React.useRef<any>({})
    Object.assign(opt.current, { size, speed, clumsy, clickFall })
    const still = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    const [ready, setReady] = React.useState(false)

    React.useEffect(() => {
        const el = root.current, cv = canvas.current
        if (!el || !cv) return
        let dead = false, raf = 0, scene: any = null, visible = true, last = 0
        const off: (() => void)[] = []
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const url = art?.src
        const imgReady = new Promise<any>((res) => {
            if (!url) return res(null)
            const img = new Image(); img.crossOrigin = "anonymous"; img.onload = () => res(img); img.onerror = () => res(null); img.src = url
        })
        Promise.all([import(/* @vite-ignore */ THREE_URL), imgReady]).then(([THREE, head]) => {
            if (dead) return
            try { scene = createScene(THREE, cv, head, opt.current) } catch { return }
            const fit = () => {
                const w = el.clientWidth || 1200, h = el.clientHeight || 800
                scene.resize(w, h, Math.min(window.devicePixelRatio || 1, w < 700 ? 2 : 1.75))
            }
            fit()
            const settle = still || reduce
            if (settle) {
                scene.st.auto = true; scene.opt.clumsy = 0
                const s = scene.path.sOfX((scene.path.x1 + el.clientWidth / el.clientHeight * 3.1))
                scene.st.s = s; scene.st.autoS = s + scene.U * 0.7; scene.st.autoT = 1e9; scene.ptr.x = 1; scene.ptr.y = 1
                for (let i = 0; i < 90; i++) scene.update(1 / 30)
                scene.render(); setReady(true)
                const ro = new ResizeObserver(() => { fit(); scene.update(0.016); scene.render() }); ro.observe(el); off.push(() => ro.disconnect())
                return
            }
            for (let i = 0; i < 20; i++) scene.update(1 / 60)
            const loop = (t: number) => {
                raf = 0; if (dead || !visible || document.hidden) return
                const dt = Math.min(0.04, last ? (t - last) / 1000 : 0.016); last = t
                scene.update(dt); scene.render(); raf = requestAnimationFrame(loop)
            }
            const start = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(loop) } }
            const ro = new ResizeObserver(() => { fit(); scene.render() }); ro.observe(el); off.push(() => ro.disconnect())
            const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start() }, { rootMargin: "80px" }); io.observe(el); off.push(() => io.disconnect())
            const norm = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, e.clientY > r.top && e.clientY < r.bottom] as any }
            const move = (e: PointerEvent) => { const [x, y, inside] = norm(e); if (inside) scene.pointer(x, y, true) }
            const down = (e: PointerEvent) => {
                const [x, y, inside] = norm(e); if (!inside) return
                scene.pointer(x, y, true)
                if (opt.current.clickFall && !(e.target as HTMLElement)?.closest?.("a,button,input,select,textarea") && scene.hit(x, y)) scene.fall()
            }
            window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerdown", down, { passive: true }); document.addEventListener("visibilitychange", start)
            off.push(() => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); document.removeEventListener("visibilitychange", start) })
            ;(el as any).__iguana = scene
            scene.render(); setReady(true); start()
        }).catch(() => {})
        return () => { dead = true; cancelAnimationFrame(raf); off.forEach((f) => f()); scene?.dispose() }
    }, [size, still, art?.src])

    return (
        <div ref={root} role="img" aria-label={label} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none", ...style }}>
            <canvas ref={canvas} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", opacity: ready ? 1 : 0, transition: "opacity .9s ease" }} />
        </div>
    )
}

addPropertyControls(IguanaViva, {
    size: { type: ControlType.Number, title: "Tamanho", defaultValue: 1, min: 0.6, max: 1.4, step: 0.05 },
    speed: { type: ControlType.Number, title: "Velocidade", defaultValue: 7.5, min: 3, max: 14, step: 0.5 },
    clumsy: { type: ControlType.Number, title: "Desastrada", defaultValue: 1, min: 0, max: 3, step: 0.25, description: "0 = nunca tropeça sozinha" },
    clickFall: { type: ControlType.Boolean, title: "Cai no clique", defaultValue: true },
    art: { type: ControlType.ResponsiveImage, title: "Arte da cabeça", description: "Opcional: ilustração do manual, 1296 × 1020 px" },
    label: { type: ControlType.String, title: "Descrição", defaultValue: "Iguana, mascote da LADA" },
})
