// Galhos: folhagem de verdade que avança sobre a estante, balança de leve e acompanha o ponteiro. É o que liga os livros à mata.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
const G = { e: "https://framerusercontent.com/images/LK8avCpKeCR08AKqCnPjnvRDYwM.webp", d: "https://framerusercontent.com/images/o62Axv9MFCXDzqTM4WjwRJgys.webp" }
interface Props { esquerda: number; direita: number; tom: number; style?: React.CSSProperties }
/**
 * Galhos
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function Galhos({ esquerda = 46, direita = 44, tom = 0.62, style }: Props) {
    const ref = React.useRef<HTMLDivElement>(null), estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    React.useEffect(() => {
        const r = ref.current; if (!r || estatico) return; let raf = 0, vis = false, mx = 0, my = 0, sx = 0, sy = 0; const [a, b] = Array.from(r.children) as HTMLElement[]
        const laco = (t: number) => { raf = vis ? requestAnimationFrame(laco) : 0; sx += (mx - sx) * 0.05; sy += (my - sy) * 0.05; const c = r.getBoundingClientRect(), p = (c.top + c.height / 2 - window.innerHeight / 2) / window.innerHeight; a.style.transform = `translate3d(${sx * -22}px,${sy * -12 + p * -46}px,0) rotate(${Math.sin(t * 0.0006) * 0.7 + sx * 0.5}deg)`; b.style.transform = `translate3d(${sx * -30}px,${sy * -14 + p * 54}px,0) rotate(${Math.sin(t * 0.0005 + 2) * 0.6}deg)` }
        const mv = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5 }
        const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(laco) }, { rootMargin: "10%" }); io.observe(r); window.addEventListener("pointermove", mv, { passive: true }); return () => { vis = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("pointermove", mv) }
    }, [estatico])
    const f = `brightness(${tom}) saturate(.85)`
    return (
        <div ref={ref} aria-hidden style={{ position: "relative", width: "100%", height: "100%", pointerEvents: "none", ...style }}>
            <img src={G.e} alt="" loading="lazy" decoding="async" style={{ position: "absolute", left: "-3%", top: -56, width: `${esquerda}%`, minWidth: 360, filter: f, transformOrigin: "0 0", WebkitMaskImage: "radial-gradient(100% 100% at 0 0,#000 48%,rgba(0,0,0,.55) 72%,transparent 97%)", maskImage: "radial-gradient(100% 100% at 0 0,#000 48%,rgba(0,0,0,.55) 72%,transparent 97%)" }} />
            <img src={G.d} alt="" loading="lazy" decoding="async" style={{ position: "absolute", right: "-3%", bottom: -56, width: `${direita}%`, minWidth: 340, filter: f, transformOrigin: "100% 100%", WebkitMaskImage: "radial-gradient(100% 100% at 100% 78%,#000 42%,rgba(0,0,0,.5) 62%,transparent 78%)", maskImage: "radial-gradient(100% 100% at 100% 78%,#000 42%,rgba(0,0,0,.5) 62%,transparent 78%)" }} />
        </div>
    )
}
Galhos.displayName = "Galhos sobre a estante"
addPropertyControls(Galhos, {
    esquerda: { type: ControlType.Number, title: "Esquerda", defaultValue: 46, min: 0, max: 100, unit: "%" },
    direita: { type: ControlType.Number, title: "Direita", defaultValue: 44, min: 0, max: 100, unit: "%" },
    tom: { type: ControlType.Number, title: "Claridade", defaultValue: 0.62, min: 0.2, max: 1.4, step: 0.02 },
})
