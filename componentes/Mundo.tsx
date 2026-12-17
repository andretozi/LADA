// Mundo: o cenário vivo do site. Uma mata só, desenhada em camadas: a serra ao amanhecer, o mergulho pela copa
// (a rolagem move a câmera) e o lado de dentro, que muda de luz a cada seção, com vaga-lumes, araras, borboletas e bichos passando.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const A = { serra: "https://framerusercontent.com/images/s9fiQmH1EvRQLlB3VpiQ82Ifp1A.png", copas: "https://framerusercontent.com/images/jOiMFyQhBu222dJdSlcAPiG3HLY.webp", portal1: "https://framerusercontent.com/images/jyza7MpNrV0AoDNIHfo6vMyb584.webp", portal2: "https://framerusercontent.com/images/TARdHNMiJPhP0gb13iKkorJhxk.webp", nevoa: "https://framerusercontent.com/images/tUzAMKwmTOGgqg4lFFw4imaXUak.webp", moita: "https://framerusercontent.com/images/8z35aiLDbiWUaJlDmtfW4Jfus.webp", bichos: "https://framerusercontent.com/images/ObsAkoPS7fHNHvxC4rEXL1imTo.webp", arara: "https://framerusercontent.com/images/pHaO1FDM1uuEHDxm9Gtg8ABsEoM.webp", morpho: "https://framerusercontent.com/images/YuSos54J9NpuBUCLTEJDJ3ozTY.webp" }
interface Cena { secao: string; sombra: string; meio: string; luz: string; frente: string; claro: number; chao: number; vagalumes: number; borboletas: number; papel: number; bichos: string }
interface Props { palavra: string; cor: string; cenas: Cena[]; vento: number; seta: boolean; destino: string; style?: React.CSSProperties }
const CENAS: Cena[] = [
    { secao: "a-liga", sombra: "#06130c", meio: "#21483a", luz: "#cbdcb9", frente: "#030b06", claro: 0.5, chao: 0.24, vagalumes: 0.6, borboletas: 0, papel: 0, bichos: "onca, quati" },
    { secao: "quem-somos", sombra: "#0c0a06", meio: "#352c15", luz: "#e2ab5c", frente: "#050602", claro: 0.6, chao: 0.17, vagalumes: 1, borboletas: 0, papel: 0, bichos: "tamandua, onca" },
    { secao: "producao", sombra: "#93ab92", meio: "#cfdbc1", luz: "#f8f5e8", frente: "#a3b89e", claro: 1, chao: 0.2, vagalumes: 0, borboletas: 0, papel: 0, bichos: "capivara" },
    { secao: "eventos", sombra: "#040b10", meio: "#12333a", luz: "#7fb9b0", frente: "#02070a", claro: 0.6, chao: 0.2, vagalumes: 0.9, borboletas: 0, papel: 0, bichos: "lobo, anta" },
    { secao: "agenda", sombra: "#12090a", meio: "#54231f", luz: "#eeb27a", frente: "#0a0405", claro: 0.6, chao: 0.22, vagalumes: 0.5, borboletas: 0, papel: 0, bichos: "onca, tamandua, anta" },
    { secao: "faca-parte", sombra: "#d9c8a4", meio: "#ebe0c8", luz: "#f6eedc", frente: "#d8c7a2", claro: 1, chao: 0, vagalumes: 0, borboletas: 0, papel: 1, bichos: "" },
]

// ---------- bichos: silhueta + articulações (coordenadas da prancha de 2048 px)
// caixa, barriga, chão, patas [quadril, joelho, pé], pescoço, olho, cauda [x, y, direção]
const BICHOS: Record<string, any> = {
    onca: { c: [36, 236, 662, 542], b: 412, p: [[205, 350, 158, 455, 162, 522, -1], [275, 380, 265, 470, 305, 516, -1], [440, 380, 432, 470, 447, 526, 1], [505, 375, 556, 455, 582, 514, 1]], n: [540, 330], o: [612, 297], r: [172, 330, 0], h: 0.2, v: 1 },
    anta: { c: [745, 216, 1306, 542], b: 412, p: [[820, 360, 775, 455, 772, 518, -1], [880, 385, 862, 465, 905, 526, -1], [1035, 385, 1030, 465, 1042, 522, 1], [1105, 375, 1145, 450, 1165, 512, 1]], n: [1160, 310], o: [1240, 300], h: 0.21, v: 0.85 },
    tamandua: { c: [1350, 266, 2010, 542], b: 432, p: [[1625, 400, 1580, 480, 1582, 520, -1], [1680, 410, 1675, 480, 1690, 515, -1], [1760, 410, 1765, 480, 1775, 526, 1], [1830, 400, 1865, 460, 1872, 512, 1]], n: [1850, 350], o: [1936, 378], r: [1585, 350, 0], h: 0.18, v: 0.8 },
    capivara: { c: [84, 866, 626, 1200], b: 1088, p: [[165, 1030, 108, 1110, 112, 1178, -1], [225, 1065, 212, 1125, 250, 1172, -1], [390, 1065, 385, 1130, 395, 1182, 1], [455, 1055, 490, 1110, 510, 1160, 1]], n: [470, 950], o: [562, 918], h: 0.15, v: 0.8 },
    lobo: { c: [736, 756, 1312, 1200], b: 1002, p: [[850, 960, 785, 1080, 770, 1180, -1], [915, 980, 895, 1110, 940, 1182, -1], [1060, 990, 1045, 1110, 1055, 1186, 1], [1130, 985, 1200, 1095, 1238, 1178, 1]], n: [1160, 870], o: [1252, 862], r: [825, 900, 0], g: [[736, 1066], [772, 1060], [796, 1044], [812, 1020], [822, 990], [826, 930]], h: 0.25, v: 1.15 },
    quati: { c: [1452, 714, 1968, 1200], b: 1097, p: [[1570, 1060, 1517, 1130, 1520, 1180, -1], [1640, 1070, 1622, 1125, 1650, 1172, -1], [1745, 1080, 1740, 1135, 1750, 1184, 1], [1815, 1070, 1850, 1130, 1880, 1170, 1]], n: [1830, 1030], o: [1905, 1048], r: [1550, 980, 1], h: 0.2, v: 1.1 },
}
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const rgb = (h: string) => { const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i.exec(h || ""); if (m) return [1, 2, 3].map((i) => parseInt(m[i], 16) / 255); const n = (h || "").match(/[\d.]+/g) || ["0", "0", "0"]; return [0, 1, 2].map((i) => +n[i] / 255) }
const mix3 = (a: number[], b: number[], t: number) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const medir = (src: string, w: number) => (src.includes("framerusercontent.com") ? `${src.split("?")[0]}?scale-down-to=${w}` : src)

const RUIDO = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}`
// lado de dentro da mata: só luz e sombra vêm da imagem, a cor vem da seção
const VF = `#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`
const FF = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D T;uniform vec2 R,r,ms,alvo,raio;uniform vec3 cs,cm,cl;uniform float t,z,claro,papel,ab,mas,sobe;
${RUIDO}
void main(){vec2 q=u;float a=R.x/R.y,b=r.x/r.y;vec2 s=a>b?vec2(1.,b/a):vec2(a/b,1.);
vec2 uv=(q-.5)*s/z+vec2(.503,.5);uv.y=1.-uv.y+sobe;
float d=1.-texture(T,uv).g;uv+=vec2(ms.x,-ms.y)*(d-.35)*.05;
float f=fbm(vec2(u.x*2.6*a*.6+t*.03,u.y*3.2-t*.012)+fbm(u*2.4+t*.02)*.8);
uv+=(vec2(f,fbm(u*4.+9.))-.45)*.006;
float l=texture(T,uv).r;
l=mix(l,l*.55+f*.42,(1.-smoothstep(.0,.75,d))*.35+.12);
float an=atan(u.x-.5-ms.x*.05,1.15-u.y);float ra=fbm(vec2(an*9.+t*.025,t*.04))*smoothstep(1.2,.1,distance(u,vec2(.5,1.15)));
l+=ra*ra*.22*(1.-papel);
l=clamp(l*claro,0.,1.);
vec3 c=mix(mix(cs,cm,smoothstep(0.,.62,l)),mix(cm,cl,smoothstep(.2,1.,l)),smoothstep(.15,.95,l));
float v=smoothstep(1.25,.35,length((u-.5)*vec2(1.1,1.2)));c*=mix(mix(.72,1.,v),1.,papel);
if(papel>.01){float g=n(u*R*.55)*.5+n(u*R*.16)*.35+h(floor(u*R))*.15;float fi=smoothstep(.62,.9,n(vec2(u.x*R.x*.02,u.y*R.y*.9)));c=mix(c,c*(.955+.075*g)-fi*.012,papel);}
c+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.02;
float m=1.;if(mas>.5){vec2 k=(u-alvo)/raio;float w=fbm(u*7.+3.)*.5;m=1.-smoothstep(.72,1.12,length(k)+w*.35);}
m*=ab;o=vec4(c*m,m);}`
// recortes: folhas, letras, aves, bichos
const VQ = `#version 300 es
in vec2 p,q;uniform vec2 R;out vec2 u,s;void main(){u=q;s=p/R;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);}`
const FQ = `#version 300 es
precision highp float;in vec2 u,s;out vec4 o;uniform sampler2D T;uniform vec4 pena;uniform vec3 cor,nev;uniform float al,mc,bias,modo,vento,t,fn,esc;
${RUIDO}
void main(){vec2 uv=u;if(vento>0.){float w=n(vec2(u.x*7.+t*.5,u.y*4.-t*.25))-.5,w2=n(u*22.+t*.9)-.5;uv+=vec2(w*.006+w2*.0016,w*.003)*vento;}
vec4 c=texture(T,uv,bias);if(modo>.5){c=vec4(cor,c.a);}else{c.rgb=mix(c.rgb,cor,mc)*esc;}
if(fn>0.)c.rgb=mix(c.rgb,nev,clamp(fn*(.55+.9*smoothstep(.1,.95,s.y)*fbm(vec2(s.x*3.+t*.04,s.y*3.))),0.,1.));
float a=c.a*al;if(pena.x>0.)a*=smoothstep(0.,pena.x,u.x)*smoothstep(0.,pena.x,1.-u.x);if(pena.y>0.)a*=smoothstep(0.,pena.y,u.y);if(pena.z>0.)a*=smoothstep(0.,pena.z,1.-u.y);
if(pena.w>0.){vec2 k=abs(u-vec2(.5,.52))*2.;float e=pow(pow(k.x,2.6)+pow(k.y,2.6),1./2.6)+.5*(fbm(u*7.)-.47)+.16*(n(u*34.)-.5);a*=1.-smoothstep(1.-pena.w,1.02-pena.w*.35,e);}
o=vec4(c.rgb*a,a);}`
const FN = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec2 R;uniform vec3 c;uniform float t,k,bx,tp;
${RUIDO}
void main(){float f=fbm(vec2(u.x*2.6*R.x/R.y*.6+t*.035,u.y*4.2)+fbm(u*3.+t*.02)*.9);float a=clamp((f-.36)*1.9,0.,1.)*smoothstep(tp,bx,u.y)*k;a=clamp(a+k*k*.35*smoothstep(tp,bx,u.y),0.,1.);o=vec4(c*a,a);}`
const VP = `#version 300 es
in vec4 p;uniform vec2 R;uniform float d;out float b;void main(){b=p.w;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);gl_PointSize=p.z*d;}`
const FP = `#version 300 es
precision mediump float;in float b;out vec4 o;uniform vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float g=exp(-r*r*5.)*.5+exp(-r*r*70.)*1.4;g*=smoothstep(1.,.7,r)*b;o=vec4(mix(c,vec3(1.,.97,.82),exp(-r*r*60.))*g,g*.25);}`

const vao = (g: number[][], x: number) => { let i = 0; while (i < g.length - 2 && x > g[i + 1][0]) i++; const [a, b] = [g[i], g[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0])) } // fresta entre a cauda e a perna
function malha(d: any) { // grade da silhueta com pesos de cada osso
    const [x0, y0, x1, y1] = d.c, P = 17, nx = Math.ceil((x1 - x0) / P), ny = Math.ceil((y1 - y0) / P), v: any[] = []
    const seg = (px: number, py: number, a: number, b: number, c: number, e: number) => { const dx = c - a, dy = e - b, t = clamp(((px - a) * dx + (py - b) * dy) / (dx * dx + dy * dy)); return Math.hypot(px - a - dx * t, py - b - dy * t) }
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const x = x0 + ((x1 - x0) * i) / nx, y = y0 + ((y1 - y0) * j) / ny; let best = 0, bd = 1e9
        d.p.forEach((l: number[], k: number) => { const s = Math.min(seg(x, y, l[0], l[1], l[2], l[3]), seg(x, y, l[2], l[3], l[4], l[5])); if (s < bd) { bd = s; best = k } })
        const l = d.p[best], wl = ss(d.b - 34, d.b + 22, y), wc = ss(l[3] - 13, l[3] + 13, y)
        let wr = 0; if (d.r) wr = d.r[2] ? (x < d.r[0] + 40 && y < d.r[1] + 20 ? ss(d.r[1] + 20, d.c[1], y) : 0) : x < d.r[0] && (d.g ? y < vao(d.g, x) : !(y > d.b + 50 && x > l[0] - 75)) ? ss(d.r[0], d.c[0], x) : 0
        if (wr > 0.02 && !d.r[2] && x < d.r[0] - 34) v.push([x, y, best, 0, wc, wr, 0]); else v.push([x, y, best, wl * (1 - wr), wc, wr, x > d.n[0] - 20 ? ss(d.n[0] - 20, d.n[0] + 70, x) * (1 - wl) : 0])
    }
    const idx: number[] = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1; idx.push(a, c, b, b, c, e) }
    const chao = Math.max(...d.p.map((l: number[]) => l[5])) + 12
    return { v, idx, chao, alt: chao - y0 }
}

/**
 * Mundo
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function Mundo({ palavra = "LADA", cor = "#F4EFE3", cenas = CENAS, vento = 1, seta = true, destino = "a-liga", style }: Props) {
    const ref = React.useRef<HTMLCanvasElement>(null), cx = React.useRef<HTMLDivElement>(null), pe = React.useRef<HTMLDivElement>(null), bt = React.useRef<HTMLButtonElement>(null)
    const alvo = RenderTarget.current(), estatico = alvo === RenderTarget.canvas || alvo === RenderTarget.export
    const [plano, setPlano] = React.useState(false), parado = estatico || plano // plano: aparelho sem WebGL, a mata vira cor chapada com a foto na abertura
    const [tam, setTam] = React.useState({ w: 1200, h: 800 })
    const lista = cenas && cenas.length ? cenas : CENAS, chave = JSON.stringify(lista)
    React.useLayoutEffect(() => { const e = cx.current; if (!e) return; const m = () => setTam({ w: e.offsetWidth, h: e.offsetHeight }); m(); const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect() }, [])
    React.useEffect(() => {
        const cv = ref.current; if (!cv || parado) return
        const gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" }) as WebGL2RenderingContext; if (!gl) { setPlano(true); return }
        const perdeu = (e: Event) => { e.preventDefault(); setPlano(true) }; cv.addEventListener("webglcontextlost", perdeu)
        const prog = (vs: string, fs: string) => { const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as any) { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn("Mundo:", gl.getShaderInfoLog(o)); gl.attachShader(p, o) } gl.linkProgram(p); const u: any = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i)!; u[a.name] = gl.getUniformLocation(p, a.name) } return { p, u } }
        const PF = prog(VF, FF), PQ = prog(VQ, FQ), PN = prog(VF, FN), PP = prog(VP, FP)
        const tela = gl.createVertexArray(), bt1 = gl.createBuffer(); gl.bindVertexArray(tela); gl.bindBuffer(gl.ARRAY_BUFFER, bt1); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        for (const P of [PF, PN]) { const a = gl.getAttribLocation(P.p, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0) }
        const din = gl.createVertexArray(), bq = gl.createBuffer(), bi = gl.createBuffer(); gl.bindVertexArray(din); gl.bindBuffer(gl.ARRAY_BUFFER, bq); { const a = gl.getAttribLocation(PQ.p, "p"), b = gl.getAttribLocation(PQ.p, "q"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(b); gl.vertexAttribPointer(b, 2, gl.FLOAT, false, 16, 8) } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi)
        const pts = gl.createVertexArray(), bp = gl.createBuffer(); gl.bindVertexArray(pts); gl.bindBuffer(gl.ARRAY_BUFFER, bp); { const a = gl.getAttribLocation(PP.p, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 0, 0) }
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        let morto = false
        const cel = window.innerWidth < 760
        const textura = (fonte: any, r: any = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r.espelha ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t }
        const tx: any = {}
        const pega = (n: string, w: number, r?: any) => new Promise<void>((ok) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { if (!morto) tx[n] = { t: textura(im, r), w: im.naturalWidth, h: im.naturalHeight }; ok() }; im.onerror = () => ok(); im.src = medir((A as any)[n], w) })
        let pronto = false, t0 = 0, fs0 = 0, letras: any[] = []
        const fazLetras = () => {
            const g = geo(), f = g.fs; if (Math.abs(f - fs0) < 1) return; fs0 = f; letras.forEach((l) => gl.deleteTexture(l.t)); letras = []
            const c = document.createElement("canvas"), k = Math.min(dpr * 1.25, 900 / f), x = c.getContext("2d")!, fonte = `500 ${f * k}px "Cormorant Garamond", Georgia, serif`, ls = -0.015 * f
            x.font = fonte; const total = x.measureText(palavra).width / k + ls * (palavra.length - 1)
            Array.from(palavra).forEach((ch, i, a) => { x.font = fonte; const larg = x.measureText(ch).width, pre = x.measureText(a.slice(0, i + 1).join("")).width - larg, m = f * k * 0.1; c.width = Math.ceil(larg + m * 2); c.height = Math.ceil(f * k * 1.05); x.font = fonte; x.fillStyle = cor; x.textBaseline = "alphabetic"; x.fillText(ch, m, f * k * 0.8); letras.push({ t: textura(c), x: pre / k + ls * i - m / k - total / 2, y: -f * 0.8, w: c.width / k, h: c.height / k }) })
        }
        let W = 1, H = 1, dpr = 1, quali = 1, lento = 0, quadros = 0
        const mede = () => { W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, cel ? 1.6 : 1.5, Math.sqrt(3.4e6 / (W * H))) * quali; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height) }
        const geo = () => abertura(W, H)
        // posições das seções
        let tops: number[] = [], fimAb = 0
        const secoes = () => { const a = document.getElementById("inicio"); fimAb = a ? a.getBoundingClientRect().bottom + window.scrollY : H; tops = lista.map((c) => { const e = document.getElementById(c.secao); return e ? e.getBoundingClientRect().top + window.scrollY : 1e9 }) }
        // ---- desenho
        const ident = [0, 1, 2, 0, 2, 3]
        const recorte = (T: any, verts: Float32Array, idx: number[] | Uint16Array, o: any) => {
            gl.useProgram(PQ.p); gl.bindVertexArray(din); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx instanceof Uint16Array ? idx : new Uint16Array(idx), gl.DYNAMIC_DRAW)
            gl.bindTexture(gl.TEXTURE_2D, T); const u = PQ.u; gl.uniform2f(u.R, W, H); gl.uniform4f(u.pena, o.lado || 0, o.topo || 0, o.base || 0, o.borda || 0); gl.uniform3fv(u.cor, o.cor || [0, 0, 0]); gl.uniform3fv(u.nev, o.nev || [0, 0, 0]); gl.uniform1f(u.al, o.al ?? 1); gl.uniform1f(u.mc, o.mc || 0); gl.uniform1f(u.bias, o.bias || 0); gl.uniform1f(u.modo, o.modo || 0); gl.uniform1f(u.vento, (o.vento || 0) * vento); gl.uniform1f(u.t, tempo); gl.uniform1f(u.fn, o.fn || 0); gl.uniform1f(u.esc, o.esc ?? 1)
            gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
        }
        const quadro = (T: any, x: number, y: number, w: number, h: number, o: any = {}, uv = [0, 0, 1, 1]) => { if ((o.al ?? 1) <= 0.002 || x > W || y > H || x + w < 0 || y + h < 0) return; recorte(T, new Float32Array([x, y, uv[0], uv[1], x + w, y, uv[2], uv[1], x + w, y + h, uv[2], uv[3], x, y + h, uv[0], uv[3]]), ident, o) }
        const neblina = (c: number[], k: number, bx = 0, tp = 1) => { if (k < 0.004) return; gl.useProgram(PN.p); gl.bindVertexArray(tela); gl.uniform2f(PN.u.R, W, H); gl.uniform3fv(PN.u.c, c); gl.uniform1f(PN.u.t, tempo); gl.uniform1f(PN.u.k, k); gl.uniform1f(PN.u.bx, bx); gl.uniform1f(PN.u.tp, tp); gl.drawArrays(gl.TRIANGLES, 0, 3) }
        // ---- vida
        const aves: any[] = [], SEQ = [7, 0, 6, 2, 5, 3, 1, 4, 1, 3, 5, 2, 6, 0]
        const revoada = (n: number, x: number, y: number, vx: number, esc: number, c?: number[]) => { for (let i = 0; i < n; i++) aves.push({ x: x - Math.sign(vx) * (i * 46 + rnd(0, 34)) * esc * 1.6, y: y + (Math.abs(i % 5) - 1.5) * 24 * esc + rnd(-14, 14), vx: vx * rnd(0.92, 1.08), vy: -rnd(10, 34), f: rnd(0, 14), e: esc * rnd(0.85, 1.12), c, s: rnd(0, 6) }) }
        const N = cel ? 26 : 54, vg = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), a: rnd(0, 6.28), p: rnd(0.4, 1), f: rnd(0, 6.28), v: rnd(0.35, 0.9), ox: 0, oy: 0 })), buf = new Float32Array(N * 4 + 8)
        const bor = Array.from({ length: cel ? 2 : 3 }, (_, i) => ({ x: rnd(0.1, 0.9), y: rnd(0.2, 0.7), a: rnd(0, 6.28), f: rnd(0, 6), e: rnd(0.75, 1.15), s: i * 31.7 }))
        const malhas: any = {}; let bicho: any = null, proximo = 5, ult = ""
        const anda = (b: any, dt: number, base: number, c: number[], fundo: number[]) => {
            const d = BICHOS[b.n], m = (malhas[b.n] ||= malha(d)), e = (H * d.h * (cel ? 0.72 : 1.18)) / m.alt, S = Math.abs(d.p[2][4] - d.p[3][4]) * 0.72, lar = (d.c[2] - d.c[0]) * e
            // parada no meio do caminho para olhar
            const cxb = b.x + lar / 2; if (!b.parou && b.para && Math.abs(cxb - W * b.para) < 14) { b.parou = 1; b.tp = rnd(2.2, 3.6) } if (b.tp > 0) b.tp -= dt
            b.amp += ((b.tp > 0 ? 0 : 1) - b.amp) * (1 - Math.exp(-4 * dt)); const ciclo = 1.25 / d.v, v = ((S / 0.62 / ciclo) * e) * b.amp; b.fase = (b.fase + (dt / ciclo) * b.amp) % 1; b.x += v * b.dir * dt
            const bob = Math.sin(b.fase * Math.PI * 4) * 2.6 * b.amp, ossos = d.p.map((l: number[], i: number) => {
                const f = (b.fase + [0, 0.5, 0.25, 0.75][i]) % 1, L1 = Math.hypot(l[2] - l[0], l[3] - l[1]), L2 = Math.hypot(l[4] - l[2], l[5] - l[3]), hx = l[0], hy = l[1] + bob + 4
                let px: number, sob = 0; if (f < 0.62) px = lerp(0.5, -0.5, f / 0.62); else { const k = (f - 0.62) / 0.38; px = lerp(-0.5, 0.5, k * k * (3 - 2 * k)); sob = Math.sin(k * Math.PI) * 17 }
                const fx = hx + (i < 2 ? -6 : 10) + px * S * b.amp, fy = m.chao - 10 - sob * b.amp; let dx = fx - hx, dy = fy - hy, D = Math.hypot(dx, dy); const mx = (L1 + L2) * 0.998; if (D > mx) { dx *= mx / D; dy *= mx / D; D = mx }
                const ca = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), an = Math.atan2(dy, dx) - l[6] * Math.acos(ca), kx = hx + Math.cos(an) * L1, ky = hy + Math.sin(an) * L1
                const r1 = an - Math.atan2(l[3] - l[1], l[2] - l[0]), r2 = Math.atan2(hy + dy - ky, hx + dx - kx) - Math.atan2(l[5] - l[3], l[4] - l[2])
                return { l, hx, hy, kx, ky, c1: Math.cos(r1), s1: Math.sin(r1), c2: Math.cos(r2), s2: Math.sin(r2) }
            })
            const out = new Float32Array(m.v.length * 4), rab = Math.sin(tempo * 1.7) * 0.13, rab2 = Math.sin(tempo * 1.7 - 1.1) * 0.16, cab = (Math.sin(b.fase * Math.PI * 4 + 0.6) * 0.018 * b.amp - (1 - b.amp) * 0.05), cc = Math.cos(cab), sc = Math.sin(cab), sx = b.dir > 0 ? 1 : -1, x0 = b.dir > 0 ? d.c[0] : d.c[2]
            for (let i = 0; i < m.v.length; i++) {
                const [x, y, k, wl, wc, wr, wh] = m.v[i]; let X = x, Y = y + bob
                if (wh > 0) { const dx = x - d.n[0], dy = y - d.n[1]; X = lerp(X, d.n[0] + dx * cc - dy * sc, wh); Y = lerp(Y, d.n[1] + dx * sc + dy * cc + bob, wh) }
                if (wr > 0) { const a = rab * wr + rab2 * wr * wr, ca = Math.cos(a), sa = Math.sin(a), dx = x - d.r[0], dy = y - d.r[1]; X = d.r[0] + dx * ca - dy * sa; Y = d.r[1] + dx * sa + dy * ca + bob }
                if (wl > 0) { const o = ossos[k], dx = x - o.l[0], dy = y - o.l[1], ax = o.hx + dx * o.c1 - dy * o.s1, ay = o.hy + dx * o.s1 + dy * o.c1, ex = x - o.l[2], ey = y - o.l[3], bx = o.kx + ex * o.c2 - ey * o.s2, by = o.ky + ex * o.s2 + ey * o.c2; X = lerp(X, lerp(ax, bx, wc), wl); Y = lerp(Y, lerp(ay, by, wc), wl) }
                out[i * 4] = b.x + (X - x0) * sx * e; out[i * 4 + 1] = base + (Y - m.chao) * e; out[i * 4 + 2] = x / 2048; out[i * 4 + 3] = y / 1365
            }
            recorte(tx.bichos.t, out, (m.ib ||= new Uint16Array(m.idx)), { modo: 1, cor: c, al: b.al })
            b.ox = b.x + (d.o[0] - x0) * sx * e; b.oy = base + (d.o[1] + bob - m.chao) * e
            return b.dir > 0 ? b.x < W + 40 : b.x + lar > -40 + lar * 0 && b.x > -40
        }
        // ---- laço
        let raf = 0, ant = 0, tempo = 0, mx = 0, my = 0, sx = 0, sy = 0, px = -1e4, py = -1e4, medida = -1e9, yS = window.scrollY, qS = 0, vS = 0, ySant = window.scrollY, ativo = -1
        const pal = { cs: [0, 0, 0], cm: [0, 0, 0], cl: [0, 0, 0], fr: [0, 0, 0], claro: 1, chao: 0, vg: 0, bo: 0, pa: 0 }
        const desenha = (t: number) => {
            raf = requestAnimationFrame(desenha); const dt = Math.min(0.05, (t - ant) / 1000 || 0.016); if (pronto && t0 && t - t0 > 3000) { quadros++; lento += t - ant; if (quadros >= 50) { if (lento / quadros > 25 && quali > 0.5) { quali *= 0.82; mede() } quadros = lento = 0 } } ant = t; if (!pronto) return
            if (!t0) t0 = t; tempo = (t - t0) / 1000
            if (t - medida > 700) { medida = t; secoes() }
            const y = window.scrollY; yS += (y - yS) * (1 - Math.exp(-11 * dt)); if (Math.abs(y - yS) < 0.3) yS = y
            sx += (mx - sx) * (1 - Math.exp(-3.2 * dt)); sy += (my - sy) * (1 - Math.exp(-3.2 * dt))
            const q = fimAb > H * 1.2 ? clamp(yS / (fimAb - H * 0.62), 0, 1.6) : yS > H * 0.5 ? 1.6 : 0; qS = q
            // luz da seção
            let i = 0, k = 0; for (let j = 1; j < tops.length; j++) if (yS > tops[j] - H) { i = j - 1; k = ss(tops[j] - H * 0.95, tops[j] - H * 0.3, yS) }
            const a = lista[i], b = lista[Math.min(i + 1, lista.length - 1)]; for (const [d, s] of [["cs", "sombra"], ["cm", "meio"], ["cl", "luz"], ["fr", "frente"]] as any) (pal as any)[d] = mix3(rgb((a as any)[s]), rgb((b as any)[s]), k)
            pal.claro = lerp(a.claro, b.claro, k); pal.chao = lerp(a.chao, b.chao, k); pal.vg = lerp(a.vagalumes, b.vagalumes, k); pal.bo = lerp(a.borboletas, b.borboletas, k); pal.pa = lerp(a.papel, b.papel, k); ativo = k > 0.5 ? Math.min(i + 1, lista.length - 1) : i
            const dentro = ss(0.36, 0.5, q), chegou = ss(0.94, 1.22, q)
            gl.clearColor(pal.cs[0], pal.cs[1], pal.cs[2], 1); gl.clear(gl.COLOR_BUFFER_BIT)
            const g = geo(), ent = tempo // entrada
            const abre = 1 - Math.pow(1 - clamp(ent / 2.6), 3)
            const P0 = { x: W / 2 - g.mw / 2 + 0.418 * g.mw, y: H - g.mh + 0.7 * g.mh }, e1 = ss(0, 0.62, q), Cx = lerp(P0.x, W / 2, e1), Cy = lerp(P0.y, H * 0.47, e1)
            const zc = Math.exp(4.3 * Math.max(0, q - 0.015) * ss(0, 0.18, q)), zl = Math.exp(2.5 * q * ss(0, 0.2, q))
            if (dentro < 1) {
                // serra e céu
                const T = tx.serra; if (T) { const s = Math.max(W / T.w, H / T.h) * 1.07 * (1 + 0.5 * q), w = T.w * s, h = T.h * s; quadro(T.t, (W - w) / 2 + sx * 9 + (Cx - P0.x) * 0.25, (H - h) / 2 + sy * 6 + 10 * (1 - abre) + q * H * 0.12, w, h, { al: 1, esc: lerp(0.34, 1, abre) }) }
                neblina([0.78, 0.8, 0.76], 0.34 + 0.5 * (1 - abre), 0.2, 0.62)
                // letras: nascem atrás das copas, uma por uma, e passam pelos lados da câmera
                letras.forEach((l, i) => { const s = clamp((ent - 0.45 - i * 0.16) / 1.7), u = 1 - Math.pow(1 - s, 4), bx = W / 2 + l.x, by = g.linha + l.y, X = Cx + (bx - P0.x) * zl + sx * 15, Y = Cy + (by - P0.y) * zl + sy * 7 + (1 - u) * g.fs * 0.86; quadro(l.t, X, Y, l.w * zl, l.h * zl, { modo: 1, cor: rgb(cor), al: ss(0, 0.25, s) * (1 - ss(0.26, 0.38, q)), bias: ss(0.16, 0.4, q) * 2 }) })
            }
            // araras cruzando
            for (let n = aves.length - 1; n >= 0; n--) { const v = aves[n]; v.x += v.vx * dt; v.y += (v.vy + Math.sin(tempo * 1.3 + v.s) * 12) * dt; v.f = (v.f + dt * 21) % 14; if ((v.vx > 0 && v.x > W + 160) || (v.vx < 0 && v.x < -160)) { aves.splice(n, 1); continue } const fr = SEQ[Math.floor(v.f)], cxx = fr % 4, cy = Math.floor(fr / 4), w = 128 * v.e, h = 144 * v.e, u0 = cxx / 4, u1 = (cxx + 1) / 4, zz = q < 0.5 ? zl : 1; const X = q < 0.5 ? Cx + (v.x - P0.x) * zz : v.x, Y = q < 0.5 ? Cy + (v.y - P0.y) * zz : v.y; if (tx.arara) quadro(tx.arara.t, X, Y, w * zz, h * zz, { modo: 1, cor: v.c || [0.06, 0.12, 0.1], al: q < 0.5 ? 0.82 * (1 - dentro) : 0.75 * chegou }, v.vx > 0 ? [u0, cy / 2, u1, (cy + 1) / 2] : [u1, cy / 2, u0, (cy + 1) / 2]) }
            if (dentro < 1 && tx.copas) { // copas: a câmera entra pelo vale
                const s = zc * lerp(1.1, 1, abre), x = Cx + (W / 2 - g.mw / 2 - P0.x) * s + sx * 30 * Math.min(zc, 2.4), yy = Cy + (H - g.mh - P0.y) * s + sy * 12 * Math.min(zc, 2.4) + (1 - abre) * H * 0.1, esc = lerp(0.3, 1, abre) * lerp(1, 0.5, ss(0.1, 0.42, q))
                quadro(tx.copas.t, x, yy, g.mw * s, g.mh * s, { vento: 1, esc, fn: 0.2 * ss(0.12, 0.4, q), nev: [0.36, 0.44, 0.39], bias: -0.4 })
                if (yy + g.mh * s < H) quadro(tx.copas.t, x, yy + g.mh * s - 1, g.mw * s, H, { esc: esc * 0.8 }, [0, 0.98, 1, 1])
                neblina([0.03, 0.08, 0.05], 0.32 * (1 - q), 0, 0.5)
            }
            const mob = W < H, z1 = Math.exp(4.6 * (q - 0.44)), q2 = q < 0.84 ? q : 0.84 + (q - 0.84) * 0.36, z2 = Math.exp(3.5 * (q2 - 0.74)), pw = mob ? W * 2.2 : Math.max(W * 1.06, H * 1.65), ph = mob ? H * 1.12 : Math.max(H * 1.08, W * 0.62)
            if (q > 0.14 && tx.nevoa && tx.portal1) { // o lado de dentro
                const zz = 1.02 + 0.34 * ss(0.35, 1.05, q) + 0.00003 * Math.max(0, yS - fimAb)
                gl.useProgram(PF.p); gl.bindVertexArray(tela); gl.bindTexture(gl.TEXTURE_2D, tx.nevoa.t); const u = PF.u
                gl.uniform2f(u.R, W, H); gl.uniform2f(u.r, tx.nevoa.w, tx.nevoa.h); gl.uniform2f(u.ms, -sx, sy); gl.uniform3fv(u.cs, pal.cs); gl.uniform3fv(u.cm, pal.cm); gl.uniform3fv(u.cl, pal.cl); gl.uniform1f(u.t, tempo * vento); gl.uniform1f(u.z, Math.min(zz, 1.6)); gl.uniform1f(u.claro, lerp(1.08, pal.claro, chegou)); gl.uniform1f(u.papel, pal.pa); gl.uniform1f(u.ab, ss(0.15, 0.28, q)); gl.uniform1f(u.mas, z1 < 2 ? 1 : 0); gl.uniform2f(u.alvo, Cx / W, 1 - (Cy + ph * z1 * 0.05) / H); gl.uniform2f(u.raio, (pw * z1 * 0.35) / W, (ph * z1 * 0.42) / H); gl.uniform1f(u.sobe, 0.035 * Math.sin(yS * 0.00035)); gl.drawArrays(gl.TRIANGLES, 0, 3)
            }
            const vida = ss(0.8, 1.05, q)
            // chão da mata: moita de trás, bicho, moita da frente
            if (vida > 0 && tx.moita && pal.chao > 0.004) {
                const R = tx.moita.h / tx.moita.w, al = vida * (1 - pal.pa), faixa = (alt: number, vel: number, c: number[], o: any) => { const h = H * alt * (cel ? 0.8 : 1), lt = h / R, off = (sx * vel * 40 + yS * vel * 0.06) / lt, y0 = H - h * lerp(0.2, 1, vida); quadro(tx.moita.t, 0, y0 + h * (o.cai || 0), W, h + 2, { modo: 1, cor: c, al, ...o }, [off, 0, off + W / lt, 1]) }
                const hd = pal.chao * 1.15, tras = mix3(pal.cm, pal.cs, 0.45)
                faixa(hd * 1.2, 0.7, tras, { bias: 1.2, al: al * 0.85 })
                const base = H - H * pal.chao * (cel ? 0.8 : 1) * 0.17
                if (bicho) { bicho.al = al * 0.96; if (!anda(bicho, dt, base, mix3(pal.cs, pal.fr, 0.4), pal.cm)) { bicho = null; proximo = tempo + rnd(7, 13) } } else if (tempo > proximo && q > 1.05 && tx.bichos && pal.chao > 0.1 && k < 0.2) {
                    const op = lista[ativo].bichos.split(/[,;]\s*/).map((s) => s.trim()).filter((s) => BICHOS[s]); if (op.length) { let n = op[Math.floor(Math.random() * op.length)]; if (n === ult && op.length > 1) n = op[(op.indexOf(n) + 1) % op.length]; ult = n; const d = BICHOS[n], lar = (d.c[2] - d.c[0]) * ((H * d.h * 1.2) / (d.c[3] - d.c[1])), dir = Math.random() < 0.5 ? 1 : -1; bicho = { n, dir, x: dir > 0 ? -lar - 20 : W + lar + 20, fase: 0, amp: 1, al: 0, para: Math.random() < 0.65 ? rnd(0.3, 0.7) : 0, tp: 0 } } else proximo = tempo + 3 }
                faixa(hd * 1.25, 1.5, pal.fr, { vento: 0.5, cai: 0.56, bias: 0.6 })
            }
            // portais de folhas
            if (q > 0.48 && z2 < 3.2 && tx.portal2) { const w = pw * 1.06 * z2, h = ph * 1.06 * z2, sai = 1 - ss(1.12, 1.5, q); quadro(tx.portal2.t, Cx - w / 2 + sx * 26 * z2, Cy - h * 0.47 + sy * 13 * z2, w, h, { al: ss(0.5, 0.7, q) * sai, borda: 0.4 * (1 - ss(0.78, 1.18, z2)), mc: 0.3 + 0.5 * (1 - ss(0.3, 0.95, z2)), cor: mix3(pal.cs, pal.cm, 1 - ss(0.35, 1, z2)), esc: lerp(1, 0.8, chegou), vento: 0.6, bias: ss(1, 1.5, z2) * 1.2 }) }
            if (q > 0.1 && z1 < 4.4 && tx.portal1) { const w = pw * z1, h = ph * z1; quadro(tx.portal1.t, Cx - w / 2 + sx * 44 * Math.min(z1, 1.6), Cy - h * 0.48 + sy * 20 * Math.min(z1, 1.6), w, h, { al: ss(0.12, 0.27, q) * (1 - ss(0.62, 0.76, q)), borda: 0.5 * (1 - ss(0.62, 1.12, z1)), mc: 0.2 * (1 - ss(0.3, 0.8, z1)) + 0.3 * ss(1, 2.6, z1), cor: z1 < 0.9 ? [0.2, 0.26, 0.22] : pal.cs, vento: 0.8, bias: ss(1, 2.6, z1) * 3 }) }
            neblina(mix3(pal.cl, [0.8, 0.86, 0.8], 0.3), 0.5 * ss(0.24, 0.4, q) * (1 - ss(0.42, 0.62, q)) + 0.28 * ss(0.62, 0.78, q) * (1 - ss(0.8, 1, q)), 0, 1.1)
            // borboletas azuis
            if (pal.bo > 0.02 && tx.morpho && q > 1) for (const b of bor) { const T = tempo + b.s; b.x += (Math.sin(T * 0.31) * 0.6 + Math.sin(T * 0.83) * 0.5) * 0.05 * dt; b.y += (Math.cos(T * 0.43) * 0.5 + Math.sin(T * 1.9) * 0.6) * 0.05 * dt; b.x = (b.x + 1.1) % 1.2 - 0.1 < -0.1 ? 1 : b.x; b.x = clamp(b.x, 0.02, 0.98); b.y = clamp(b.y, 0.12, 0.8); const s = (cel ? 34 : 58) * b.e, an = Math.sin(T * 0.5) * 0.7, ab = 0.16 + 0.84 * Math.abs(Math.sin(T * 8.2)), X = b.x * W + sx * 34, Y = b.y * H + sy * 20, c = Math.cos(an), n = Math.sin(an), v = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].flatMap(([a, d, uu, vv]) => { const lx = a * s * ab, ly = d * s * 0.95; return [X + lx * c - ly * n, Y + lx * n + ly * c, uu, vv] }); recorte(tx.morpho.t, new Float32Array(v), ident, { al: pal.bo, esc: 0.8 + 0.5 * ab }) }
            // vaga-lumes (e o brilho do olho da onça)
            const br = pal.vg * ss(0.55, 0.95, q), dS = yS - ySant; ySant = yS; let m = 0
            if (br > 0.01) for (const f of vg) {
                f.a += (Math.sin(tempo * 0.7 + f.f * 3) * 1.4) * dt; f.x += (Math.cos(f.a) * 0.018 * f.v * dt * 60) / 60 * (H / W) * 1.6; f.y += Math.sin(f.a) * 0.018 * f.v * dt - (dS / H) * 0.28 * f.p
                if (f.x < -0.04) f.x = 1.04; if (f.x > 1.04) f.x = -0.04; if (f.y < -0.05) f.y = 1.02; if (f.y > 1.05) f.y = -0.02
                let X = f.x * W + sx * 60 * f.p, Y = f.y * H + sy * 34 * f.p; const dx = X - px, dy = Y - py, D = Math.hypot(dx, dy), k2 = D < 170 ? (1 - D / 170) : 0; f.ox += (dx / (D + 1) * k2 * 60 - f.ox) * 0.08; f.oy += (dy / (D + 1) * k2 * 60 - f.oy) * 0.08
                const pi = Math.pow(0.5 + 0.5 * Math.sin(tempo * (0.8 + f.v) + f.f * 5), 3); buf.set([X + f.ox, Y + f.oy, (14 + 34 * f.p) * (1 + k2 * 0.7), br * (0.12 + pi + k2 * 0.8)], m++ * 4)
            }
            if (bicho && bicho.amp < 0.6 && bicho.ox) buf.set([bicho.ox, bicho.oy, 17, (1 - bicho.amp) * 1.25 * bicho.al * (Math.sin(tempo * 1.9) > -0.96 ? 1 : 0)], m++ * 4)
            if (m) { gl.useProgram(PP.p); gl.bindVertexArray(pts); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, m * 4), gl.DYNAMIC_DRAW); gl.uniform2f(PP.u.R, W, H); gl.uniform1f(PP.u.d, dpr); gl.uniform3f(PP.u.c, 1, 0.78, 0.34); gl.drawArrays(gl.POINTS, 0, m) }
            // revoadas de tempos em tempos
            if (tempo > ave) { if (q < 0.06) { const d = Math.random() < 0.5 ? 1 : -1; revoada(Math.floor(rnd(2, 6)), d > 0 ? -60 : W + 60, H * rnd(0.12, 0.3), d * rnd(95, 135), rnd(0.28, 0.42)) } else if (q > 1.2 && pal.pa < 0.2 && Math.random() < 0.7) { const d = Math.random() < 0.5 ? 1 : -1; revoada(Math.floor(rnd(2, 5)), d > 0 ? -90 : W + 90, H * rnd(0.16, 0.42), d * rnd(130, 180), rnd(0.45, 0.75), mix3(pal.cs, pal.cm, 0.35)) } ave = tempo + rnd(11, 19) }
            if (bt.current) bt.current.style.opacity = String(ss(4.2, 5.4, ent) * (1 - ss(0, 0.05, q)))
            if (bt.current) bt.current.style.visibility = q > 0.05 ? "hidden" : "visible"
        }
        let ave = 13
        const mv = (e: PointerEvent) => { mx = -(e.clientX / window.innerWidth - 0.5) * 2; my = -(e.clientY / window.innerHeight - 0.5) * 2; px = e.clientX; py = e.clientY }
        const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { ant = performance.now(); raf = requestAnimationFrame(desenha) } }
        const rz = () => { mede(); fazLetras(); medida = -1e9 }
        ;(async () => {
            await Promise.all([pega("serra", cel ? 1600 : 2560), pega("copas", cel ? 1800 : 2800), Promise.race([(document as any).fonts?.load(`500 120px "Cormorant Garamond"`, palavra), new Promise((r) => setTimeout(r, 2500))])])
            if (morto) return; mede(); fazLetras(); secoes(); yS = window.scrollY; pronto = true; cv.style.opacity = "1"; if (pe.current) pe.current.style.opacity = "0"
            setTimeout(() => { if (!morto && tx.arara && qS < 0.06) revoada(9, W * 0.74, g0().y, -150, 0.34) }, 2300)
            await pega("arara", 1536); await pega("nevoa", cel ? 1280 : 2048); await Promise.all([pega("portal1", cel ? 1280 : 2560), pega("portal2", cel ? 1280 : 2560), pega("moita", cel ? 2048 : 3072, { espelha: 1 }), pega("bichos", 2048), lista.some((c) => c.borboletas > 0.02) ? pega("morpho", 512) : null])
        })()
        const g0 = () => ({ y: H - geo().mh * 0.82 })
        mede(); vis(); window.addEventListener("resize", rz); window.addEventListener("pointermove", mv, { passive: true }); document.addEventListener("visibilitychange", vis)
        ;(cv as any).__mundo = { est: () => ({ q: qS, tempo, aves: aves.length, bicho: bicho && bicho.n, ativo, dpr }), bicho: (n: string, dir = 1, x?: number) => { const d = BICHOS[n]; bicho = { n, dir, x: x ?? -100, fase: 0, amp: 1, al: 0, para: 0, tp: 0 } }, para: () => { if (bicho) bicho.tp = 3 }, revoada, pal }
        return () => { morto = true; cancelAnimationFrame(raf); window.removeEventListener("resize", rz); window.removeEventListener("pointermove", mv); document.removeEventListener("visibilitychange", vis); gl.getExtension("WEBGL_lose_context")?.loseContext() }
    }, [chave, vento, palavra, cor])
    React.useEffect(() => {
        if (!plano || estatico) return; const c = cx.current, p = pe.current; if (!c || !p) return; c.style.transition = "background .8s"
        const f = () => { const H = window.innerHeight, a = document.getElementById("inicio"); p.style.opacity = !a || a.getBoundingClientRect().bottom > H * 0.9 ? "1" : "0"; let cor = "#173323"; lista.forEach((q) => { const e = document.getElementById(q.secao); if (e && e.getBoundingClientRect().top < H * 0.6) cor = q.claro >= 1 ? q.luz : q.meio }); c.style.background = cor }
        f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f)
    }, [plano, estatico, chave])
    const mergulha = () => { const e = document.getElementById(destino); if (!e) return; const de = window.scrollY, ate = e.getBoundingClientRect().top + de, t0 = performance.now(), D = 5200; let para = false; const p = () => (para = true); window.addEventListener("wheel", p, { once: true, passive: true }); window.addEventListener("touchstart", p, { once: true, passive: true }); const f = (t: number) => { if (para) return; const k = clamp((t - t0) / D), e2 = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; window.scrollTo({ top: lerp(de, ate, e2), behavior: "instant" as any }); if (k < 1) requestAnimationFrame(f) }; requestAnimationFrame(f) }
    const g = abertura(tam.w, tam.h)
    return (
        <div ref={cx} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#173323", ...style }}>
            <h1 style={{ position: "absolute", width: 1, height: 1, margin: -1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }}>LADA, Liga Acadêmica de Direito Ambiental da PUC-SP</h1>
            <div ref={pe} aria-hidden style={{ position: "absolute", inset: 0, transition: "opacity .5s", filter: parado ? undefined : "brightness(.34)" }}>
                <img src={medir(A.serra, 2560)} alt="" decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                {parado && <div style={{ position: "absolute", left: 0, right: 0, top: g.linha - g.fs * 0.8185, textAlign: "center", font: `500 ${g.fs}px/1 "Cormorant Garamond", Georgia, serif`, letterSpacing: "-.015em", color: cor, whiteSpace: "nowrap" }}>{palavra}</div>}
                {parado && <img src={medir(A.copas, 2800)} alt="" style={{ position: "absolute", left: "50%", bottom: 0, width: g.mw, height: g.mh, marginLeft: -g.mw / 2, objectFit: "fill", maxWidth: "none" }} />}
            </div>
            <canvas ref={ref} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", opacity: 0, transition: "opacity .5s" }} />
            {seta && !parado && <button ref={bt} type="button" aria-label="Entrar na mata" onClick={mergulha} style={{ position: "absolute", left: "50%", bottom: "clamp(84px,13vh,130px)", width: 64, height: 64, marginLeft: -32, border: 0, padding: 0, background: "none", color: cor, cursor: "pointer", opacity: 0 }}>
                <svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M32 14v34M20 37l12 12 12-12"><animateTransform attributeName="transform" type="translate" values="0 -4;0 5;0 -4" dur="2.4s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .2 1;.4 0 .2 1" /></path></svg>
            </button>}
        </div>
    )
}
function abertura(w: number, h: number) { // medidas da mata e do nome
    const cel = w < 760, alto = 58 + (cel ? 6 : w < h ? 6 : 0), mw = Math.max(w * 1.07, (h * (alto / 100)) / 0.285), mh = mw * 0.285, fs = Math.min(w * (cel ? 0.362 : 0.315), h * 0.68)
    return { mw, mh, fs, linha: Math.max(fs * 0.72 + 84, h - mh * (cel ? 0.8 : w < h ? 0.74 : 0.6)) }
}
Mundo.displayName = "Mundo (cenário do site)"
addPropertyControls(Mundo, {
    palavra: { type: ControlType.String, title: "Nome", defaultValue: "LADA" },
    cor: { type: ControlType.Color, title: "Cor do nome", defaultValue: "#F4EFE3" },
    vento: { type: ControlType.Number, title: "Vento", defaultValue: 1, min: 0, max: 2, step: 0.1 },
    seta: { type: ControlType.Boolean, title: "Seta", defaultValue: true },
    destino: { type: ControlType.String, title: "Seta leva a", defaultValue: "a-liga" },
    cenas: {
        type: ControlType.Array, title: "Luz das seções", maxCount: 10, defaultValue: CENAS as any,
        control: { type: ControlType.Object, controls: {
            secao: { type: ControlType.String, title: "Seção", defaultValue: "a-liga" },
            sombra: { type: ControlType.Color, title: "Sombra", defaultValue: "#06130c" }, meio: { type: ControlType.Color, title: "Meio", defaultValue: "#1b4231" }, luz: { type: ControlType.Color, title: "Luz", defaultValue: "#8fbf97" }, frente: { type: ControlType.Color, title: "Folhagem", defaultValue: "#030b06" },
            claro: { type: ControlType.Number, title: "Claridade", defaultValue: 0.6, min: 0, max: 1.4, step: 0.02 }, chao: { type: ControlType.Number, title: "Chão", defaultValue: 0.2, min: 0, max: 0.5, step: 0.01 },
            vagalumes: { type: ControlType.Number, title: "Vaga-lumes", defaultValue: 0.5, min: 0, max: 1, step: 0.1 }, borboletas: { type: ControlType.Number, title: "Borboletas", defaultValue: 0, min: 0, max: 1, step: 0.1 }, papel: { type: ControlType.Number, title: "Papel", defaultValue: 0, min: 0, max: 1, step: 0.1 },
            bichos: { type: ControlType.String, title: "Bichos", defaultValue: "onca", description: "onca, anta, tamandua, capivara, lobo, quati" },
        } },
    },
})
