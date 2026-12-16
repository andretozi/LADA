// Texto que se acende: as palavras saem da penumbra conforme a página rola, como se a luz passasse por elas.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
interface Props { texto: string; cor: string; brilho: string; maximo: number; alinha: "left" | "center"; style?: React.CSSProperties }
/**
 * Texto que se acende
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function TextoLuz({ texto = "", cor = "#F4EFE3", brilho = "#F3DFAE", maximo = 64, alinha = "left", style }: Props) {
    const ref = React.useRef<HTMLParagraphElement>(null), estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    const palavras = React.useMemo(() => texto.split(/\s+/).filter(Boolean), [texto])
    React.useEffect(() => {
        const p = ref.current; if (!p || estatico) return; const s = Array.from(p.querySelectorAll<HTMLElement>("[data-p]")); let raf = 0, vis = false, atual = -1
        const laco = () => { raf = 0; const b = p.getBoundingClientRect(), H = window.innerHeight, alvo = Math.min(1.08, Math.max(0, (H * 0.86 - b.top) / (b.height + H * 0.36))); atual = atual < 0 ? alvo : atual + (alvo - atual) * 0.14; const f = atual * (s.length + 5)
            s.forEach((e, i) => { const k = Math.min(1, Math.max(0, (f - i) / 5)), l = Math.sin(k * Math.PI); e.style.opacity = String(0.16 + 0.84 * k); e.style.textShadow = l > 0.03 ? `0 0 ${26 * l}px ${brilho}` : "none"; e.style.color = l > 0.35 ? brilho : "" })
            if (vis && Math.abs(alvo - atual) > 0.0008) raf = requestAnimationFrame(laco) }
        const pede = () => { if (!raf && vis) raf = requestAnimationFrame(laco) }
        const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; pede() }, { rootMargin: "20% 0px" }); io.observe(p); window.addEventListener("scroll", pede, { passive: true }); window.addEventListener("resize", pede)
        return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("scroll", pede); window.removeEventListener("resize", pede) }
    }, [palavras, estatico, brilho])
    return <p ref={ref} aria-label={texto} style={{ margin: 0, width: "100%", color: cor, textAlign: alinha, font: `500 clamp(30px,4.5vw,${maximo}px)/1.16 "Cormorant Garamond", Georgia, serif`, letterSpacing: "-.008em", textWrap: "pretty", ...style } as any}>{palavras.map((w, i) => <React.Fragment key={i}><span aria-hidden data-p="" style={{ transition: "color .5s" }}>{w}</span> </React.Fragment>)}</p>
}
TextoLuz.displayName = "Texto que se acende"
addPropertyControls(TextoLuz, {
    texto: { type: ControlType.String, title: "Texto", displayTextArea: true, defaultValue: "Direito Ambiental levado a sério, desde a graduação." },
    cor: { type: ControlType.Color, title: "Cor", defaultValue: "#F4EFE3" }, brilho: { type: ControlType.Color, title: "Brilho", defaultValue: "#F3DFAE" },
    maximo: { type: ControlType.Number, title: "Tamanho máx.", defaultValue: 64, min: 24, max: 120, unit: "px" },
    alinha: { type: ControlType.Enum, title: "Alinhar", options: ["left", "center"], optionTitles: ["Esquerda", "Centro"], defaultValue: "left" },
})
