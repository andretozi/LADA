// Abertura: o nome LADA nasce atrás das copas. Ao rolar, o nome afunda na mata; o cursor dá profundidade.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
interface Props { palavra: string; copas?: { src?: string; srcSet?: string; alt?: string }; cor: string; altura: number; style?: React.CSSProperties }
/**
 * Abertura
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function Abertura({ palavra = "LADA", copas, cor = "#F4EFE3", altura = 58, style }: Props) {
    const raiz = React.useRef<HTMLDivElement>(null), nome = React.useRef<HTMLDivElement>(null), mata = React.useRef<HTMLDivElement>(null)
    const estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    const [tam, setTam] = React.useState({ w: 1200, h: 800 })
    React.useLayoutEffect(() => { const e = raiz.current; if (!e) return; const m = () => setTam({ w: e.offsetWidth, h: e.offsetHeight }); m(); const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect() }, [])
    React.useEffect(() => {
        if (estatico) return
        let raf = 0, mx = 0, sx = 0, vivo = true
        const laco = () => { if (!vivo) return; raf = requestAnimationFrame(laco); const r = raiz.current!.getBoundingClientRect(); if (r.bottom < -50) return; const y = Math.max(0, -r.top); sx += (mx - sx) * 0.06
            if (nome.current) nome.current.style.transform = `translate3d(${sx * -10}px,${y * 0.34}px,0)`
            if (mata.current) mata.current.style.transform = `translate3d(${sx * -24}px,${y * -0.06}px,0)` }
        const mv = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5 }
        raf = requestAnimationFrame(laco); window.addEventListener("pointermove", mv, { passive: true })
        return () => { vivo = false; cancelAnimationFrame(raf); window.removeEventListener("pointermove", mv) }
    }, [])
    const { w, h } = tam, cel = w < 760
    const R = 0.285 // proporção da foto das copas
    const alto = altura + (cel ? 15 : w < h ? 10 : 0) // no celular a mata sobe para dar lugar ao texto
    const mw = Math.max(w * 1.07, (h * (alto / 100)) / R), mh = mw * R
    const fs = Math.min(w * (cel ? 0.365 : 0.302), h * 0.62)
    const tela = typeof window !== "undefined" && window.innerWidth - w < 40 ? Math.max(w, window.innerWidth) : w // largura com a barra de rolagem
    const linha = cel ? Math.max(175, Math.min(h - mh * 0.79, h - 512)) : Math.min(h - mh * (w < h ? 0.75 : 0.62), tela < 1200 ? Math.max(260, h - 432) : h - 338) // onde as letras encostam na mata
    const mask = "linear-gradient(to bottom,#000 72%,rgba(0,0,0,.6) 86%,transparent 100%)"
    return (
        <div ref={raiz} aria-hidden style={{ position: "relative", width: "100%", height: "100%", overflow: "clip", ...style } as any}>
            <div ref={nome} style={{ position: "absolute", left: 0, right: 0, top: linha - fs * 0.8185, textAlign: "center", font: `500 ${fs}px/1 "Cormorant Garamond", Georgia, serif`, letterSpacing: "-.015em", color: cor, whiteSpace: "nowrap", userSelect: "none", willChange: "transform" }}>{palavra}</div>
            <div ref={mata} style={{ position: "absolute", left: "50%", bottom: 0, width: mw, height: mh, marginLeft: -mw / 2, willChange: "transform", WebkitMaskImage: mask, maskImage: mask }}>
                {copas?.src && <img src={copas.src} srcSet={copas.srcSet} sizes={`${Math.round(mw)}px`} alt="" style={{ width: "100%", height: "100%", objectFit: "fill", display: "block" }} />}
                <div style={{ position: "absolute", inset: 0, top: cel ? "34%" : "40%", background: `linear-gradient(to bottom,transparent,rgba(9,24,15,${cel ? 0.66 : 0.5}) 38%,rgba(9,24,15,.84) 80%)` }} />
            </div>
        </div>
    )
}
Abertura.displayName = "Abertura na mata"
addPropertyControls(Abertura, {
    palavra: { type: ControlType.String, title: "Nome", defaultValue: "LADA" },
    copas: { type: ControlType.ResponsiveImage, title: "Copas" },
    cor: { type: ControlType.Color, title: "Cor", defaultValue: "#F4EFE3" },
    altura: { type: ControlType.Number, title: "Altura", defaultValue: 58, min: 30, max: 100, unit: "%" },
})
