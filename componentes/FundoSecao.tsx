// Fundo de seção com bordas que se dissolvem em névoa, para trechos claros aparecerem sem corte seco.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
interface Props { imagem?: { src?: string; alt?: string }; cor: string; veu: number; topo: number; base: number; posicao: string; style?: React.CSSProperties }
/**
 * Fundo de seção
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function FundoSecao({ imagem, cor = "#E9EEDC", veu = 0, topo = 220, base = 220, posicao = "center", style }: Props) {
    const suave = (a: number, dir: string) => a <= 0 ? "linear-gradient(#000,#000)" : `linear-gradient(${dir},transparent 0,rgba(0,0,0,.12) ${a * 0.2}px,rgba(0,0,0,.5) ${a * 0.5}px,rgba(0,0,0,.88) ${a * 0.8}px,#000 ${a}px)`
    const mask = `${suave(topo, "to bottom")},${suave(base, "to top")}`
    const src = imagem?.src
    return (
        <div aria-hidden style={{ position: "relative", width: "100%", height: "100%", WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: "source-in", maskComposite: "intersect", background: cor, overflow: "hidden", ...style }}>
            {src && <img src={src} srcSet={(imagem as any)?.srcSet} sizes="100vw" alt="" loading="lazy" decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: posicao }} />}
            {veu > 0 && <div style={{ position: "absolute", inset: 0, background: cor, opacity: veu }} />}
        </div>
    )
}
FundoSecao.displayName = "Fundo com névoa"
addPropertyControls(FundoSecao, {
    imagem: { type: ControlType.ResponsiveImage, title: "Foto" },
    cor: { type: ControlType.Color, title: "Cor", defaultValue: "#E9EEDC" },
    veu: { type: ControlType.Number, title: "Véu", defaultValue: 0, min: 0, max: 1, step: 0.05 },
    topo: { type: ControlType.Number, title: "Névoa topo", defaultValue: 220, min: 0, max: 700, step: 10, unit: "px" },
    base: { type: ControlType.Number, title: "Névoa base", defaultValue: 220, min: 0, max: 700, step: 10, unit: "px" },
    posicao: { type: ControlType.String, title: "Posição", defaultValue: "center" },
})
