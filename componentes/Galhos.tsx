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
export default function Galhos({ esquerda = 34, direita = 40, tom = 0.62, style }: Props) {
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
            <img src={G.e} alt="" loading="lazy" decoding="async" style={{ position: "absolute", left: "-2%", top: 0, width: `${esquerda}%`, minWidth: 220, filter: f, transformOrigin: "0 50%", WebkitMaskImage: "radial-gradient(96% 50% at 0 48%,#000 34%,rgba(0,0,0,.5) 68%,transparent 100%)", maskImage: "radial-gradient(96% 50% at 0 48%,#000 34%,rgba(0,0,0,.5) 68%,transparent 100%)" }} />
            <img src={G.d} alt="" loading="lazy" decoding="async" style={{ position: "absolute", right: "-2%", bottom: 0, width: `${direita}%`, minWidth: 220, filter: f, transformOrigin: "100% 50%", WebkitMaskImage: "radial-gradient(96% 50% at 100% 50%,#000 34%,rgba(0,0,0,.5) 68%,transparent 100%)", maskImage: "radial-gradient(96% 50% at 100% 50%,#000 34%,rgba(0,0,0,.5) 68%,transparent 100%)" }} />
        </div>
    )
}
Galhos.displayName = "Galhos sobre a estante"
addPropertyControls(Galhos, {
    esquerda: { type: ControlType.Number, title: "Esquerda", defaultValue: 34, min: 0, max: 100, unit: "%" },
    direita: { type: ControlType.Number, title: "Direita", defaultValue: 40, min: 0, max: 100, unit: "%" },
    tom: { type: ControlType.Number, title: "Claridade", defaultValue: 0.62, min: 0.2, max: 1.4, step: 0.02 },
})
