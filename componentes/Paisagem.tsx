// Paisagem: o fundo do site. Uma mata só, do amanhecer à noite: a foto muda com a rolagem, atravessada por neblina viva.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

interface Cena { imagem?: { src?: string; alt?: string }; secao: string; escuro: number; vagalumes: boolean }
interface Props { cenas: Cena[]; neblina: number; movimento: number; style?: React.CSSProperties }
const medir = (src: string, w: number) => (src.includes("framerusercontent.com") ? `${src.split("?")[0]}?scale-down-to=${w}` : src)

const VS = `attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`
const FS = `precision highp float;varying vec2 u;uniform sampler2D A,B;uniform vec2 R,ra,rb;uniform float m,t,fog,da,db,fa,fb,py;uniform vec2 ms;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec2 capa(vec2 q,vec2 r,float z){float a=R.x/R.y,b=r.x/r.y;vec2 s=a>b?vec2(1.,b/a):vec2(a/b,1.);return (q-.5)*s/z+.5;}
vec3 vaga(vec2 q,float k){vec3 c=vec3(0.);for(int i=0;i<16;i++){float f=float(i);vec2 o=vec2(h(vec2(f,1.7)),h(vec2(f,8.3)));o+=.05*vec2(sin(t*.23+f*2.1)+.5*sin(t*.41+f),cos(t*.19+f*1.3));vec2 d=(q-o)*vec2(R.x/R.y,1.);float b=pow(.5+.5*sin(t*(.6+h(vec2(f,3.))*.7)+f*4.),4.);float l=dot(d,d);c+=vec3(1.,.82,.42)*b*(.000045/(l+.00003)+.0011*exp(-l*900.));}return c*k;}
void main(){vec2 q=u;vec2 par=ms*.012;
float w=fbm(vec2(u.x*2.4*R.x/R.y*.6,u.y*2.6)+vec2(t*.02,m*.8));
float e=smoothstep(0.,1.,m);float k=smoothstep(w-.22,w+.22,e*1.44-.22);
float desv=(w-.5)*.05*e*(1.-e)*4.;
vec2 qa=q+par+vec2(desv,py*.02),qb=q+par*1.2+vec2(-desv,(py-1.)*.02);
vec3 a=texture2D(A,capa(qa,ra,1.07+.05*e)).rgb*(1.-da),b=texture2D(B,capa(qb,rb,1.12-.05*e)).rgb*(1.-db);
vec3 c=mix(a,b,k);
float nb=fbm(vec2(u.x*3.+t*.035,u.y*4.6-t*.01)+fbm(u*3.+t*.02)*.9);
float alt=smoothstep(.75,.05,u.y);float tr=e*(1.-e)*4.;
vec3 cor=mix(vec3(.63,.71,.67),vec3(.2,.28,.25),mix(step(.45,da),step(.45,db),k));
c=mix(c,cor,clamp((nb-.42)*1.5*alt*fog*.55+tr*.3*smoothstep(.25,.75,nb)*fog,0.,.75));
c+=vaga(u+par*2.,mix(fa,fb,k));
c+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.018;
gl_FragColor=vec4(c,1.);}`

/**
 * Paisagem
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function Paisagem({ cenas = [], neblina = 1, movimento = 1, style }: Props) {
    const ref = React.useRef<HTMLCanvasElement>(null), cx = React.useRef<HTMLDivElement>(null)
    const alvo = RenderTarget.current(), estatico = alvo === RenderTarget.canvas || alvo === RenderTarget.export
    const validas = cenas.filter((c) => c.imagem?.src)
    React.useEffect(() => {
        const cv = ref.current; if (!cv || estatico || !validas.length) return
        const gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" }); if (!gl) return
        const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn("Paisagem:", gl.getShaderInfoLog(o)); return o }
        const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p)
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const ap = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0)
        const un: any = {}; ["A", "B", "R", "ra", "rb", "m", "t", "fog", "da", "db", "fa", "fb", "py", "ms"].forEach((n) => (un[n] = gl.getUniformLocation(p, n))); gl.uniform1i(un.A, 0); gl.uniform1i(un.B, 1)
        const cel = window.innerWidth < 760
        const tx = validas.map((c, i) => {
            const t = gl.createTexture(), o: any = { t, r: [16, 9], ok: false, pede: false }
            gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([23, 51, 35]))
            o.carrega = () => { if (o.pede) return; o.pede = true; const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { if (morto) return; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); o.r = [im.naturalWidth, im.naturalHeight]; o.ok = true; if (i === 0) cv.style.opacity = "1" }; im.src = medir(c.imagem!.src!, cel ? 1600 : 2560) }
            return o
        })
        tx[0].carrega()
        let morto = false, raf = 0, pos = 0, alvoPos = 0, py = 0, mx = 0, my = 0, sx = 0, sy = 0, t0 = performance.now(), medida = 0, tops: number[] = []
        const tam = () => { const d = Math.min(window.devicePixelRatio || 1, cel ? 1.25 : 1.25); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); gl.viewport(0, 0, cv.width, cv.height) }
        const mede = () => { tops = validas.map((c, i) => { const e = document.getElementById(c.secao); return e ? e.getBoundingClientRect().top + window.scrollY : i === 0 ? 0 : 1e9 }) }
        const rol = () => { const H = window.innerHeight, y = window.scrollY; let v = 0; for (let i = 1; i < tops.length; i++) { const a = tops[i] - H * 0.85, b = tops[i] - H * 0.15; v += Math.min(1, Math.max(0, (y - a) / (b - a))) } alvoPos = v }
        const laco = (t: number) => {
            raf = requestAnimationFrame(laco)
            if (t - medida > 900) { medida = t; mede() }
            rol(); pos += (alvoPos - pos) * 0.12; if (Math.abs(alvoPos - pos) < 0.0005) pos = alvoPos
            const i = Math.min(Math.floor(pos), tx.length - 1), j = Math.min(i + 1, tx.length - 1), m = pos - i
            tx[i].carrega(); if (pos > i + 0.01 || alvoPos >= i - 0.5) tx[j].carrega()
            sx += (mx - sx) * 0.05; sy += (my - sy) * 0.05
            gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx[i].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (tx[j].ok ? tx[j] : tx[i]).t); gl.activeTexture(gl.TEXTURE0)
            const a = validas[i], b = validas[j]
            gl.uniform2f(un.R, cv.width, cv.height); gl.uniform2fv(un.ra, tx[i].r); gl.uniform2fv(un.rb, (tx[j].ok ? tx[j] : tx[i]).r); gl.uniform1f(un.m, m); gl.uniform1f(un.t, ((t - t0) / 1000) * movimento)
            gl.uniform1f(un.fog, neblina); gl.uniform1f(un.da, a.escuro ?? 0); gl.uniform1f(un.db, b.escuro ?? 0); gl.uniform1f(un.fa, a.vagalumes ? 1 : 0); gl.uniform1f(un.fb, b.vagalumes ? 1 : 0); gl.uniform1f(un.py, m); gl.uniform2f(un.ms, sx * movimento, sy * movimento)
            gl.drawArrays(gl.TRIANGLES, 0, 3)
        }
        const mv = (e: PointerEvent) => { mx = (e.clientX / window.innerWidth - 0.5) * -2; my = (e.clientY / window.innerHeight - 0.5) * 2 }
        const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(laco) }
        tam(); mede(); rol(); pos = alvoPos; vis()
        window.addEventListener("resize", tam); window.addEventListener("pointermove", mv, { passive: true }); document.addEventListener("visibilitychange", vis)
        return () => { morto = true; cancelAnimationFrame(raf); window.removeEventListener("resize", tam); window.removeEventListener("pointermove", mv); document.removeEventListener("visibilitychange", vis); gl.getExtension("WEBGL_lose_context")?.loseContext() }
    }, [JSON.stringify(validas.map((c) => [c.imagem!.src, c.secao, c.escuro, c.vagalumes])), neblina, movimento])
    const capa = validas[0]?.imagem?.src
    return (
        <div ref={cx} aria-hidden style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#173323", ...style }}>
            {capa && <img src={medir(capa, 2560)} alt="" decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: `brightness(${1 - (validas[0].escuro || 0)})` }} />}
            {!estatico && <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", opacity: 0, transition: "opacity .8s" }} />}
        </div>
    )
}
Paisagem.displayName = "Paisagem (fundo do site)"
addPropertyControls(Paisagem, {
    cenas: {
        type: ControlType.Array, title: "Cenas", maxCount: 10,
        control: { type: ControlType.Object, controls: {
            imagem: { type: ControlType.ResponsiveImage, title: "Foto" },
            secao: { type: ControlType.String, title: "Seção", defaultValue: "inicio", description: "ID da seção em que a foto entra." },
            escuro: { type: ControlType.Number, title: "Escurecer", defaultValue: 0, min: 0, max: 0.9, step: 0.05 },
            vagalumes: { type: ControlType.Boolean, title: "Vaga-lumes", defaultValue: false },
        } },
    },
    neblina: { type: ControlType.Number, title: "Neblina", defaultValue: 1, min: 0, max: 2, step: 0.1 },
    movimento: { type: ControlType.Number, title: "Movimento", defaultValue: 1, min: 0, max: 2, step: 0.1 },
})
