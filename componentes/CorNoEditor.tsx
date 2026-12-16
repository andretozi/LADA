// Cor de apoio que só aparece no editor do Framer: no site, quem pinta o fundo é o Mundo. Serve para o texto escuro continuar legível enquanto você edita.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
/**
 * Cor no editor
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function CorNoEditor({ cor = "#E9EDDD", style }: { cor: string; style?: React.CSSProperties }) {
    const alvo = RenderTarget.current()
    if (alvo !== RenderTarget.canvas && alvo !== RenderTarget.export && alvo !== RenderTarget.thumbnail) return null
    return <div aria-hidden style={{ width: "100%", height: "100%", background: cor, ...style }} />
}
CorNoEditor.displayName = "Cor só no editor"
addPropertyControls(CorNoEditor, { cor: { type: ControlType.Color, title: "Cor", defaultValue: "#E9EDDD" } })
