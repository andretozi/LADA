// Folha de herbário: o papel antigo, de borda irregular, que segura a ficha de inscrição. Em telas estreitas a planta sai e fica só o papel.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
const F = { planta: "https://framerusercontent.com/images/Vr4umOIVHYGWSBtqxZXUvJJFYo.webp", papel: "https://framerusercontent.com/images/iutbIwU6HputkLgytRK5zghAI9o.webp" }
/**
 * Folha de herbário
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function FolhaHerbario({ soPapel = false, style }: { soPapel: boolean; style?: React.CSSProperties }) {
    return <div aria-hidden style={{ width: "100%", height: "100%", filter: "drop-shadow(0 2px 3px rgba(0,0,0,.35)) drop-shadow(0 36px 60px rgba(0,0,0,.5))", ...style }}><img src={soPapel ? F.papel : F.planta} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "fill" }} /></div>
}
FolhaHerbario.displayName = "Folha de herbário"
addPropertyControls(FolhaHerbario, { soPapel: { type: ControlType.Boolean, title: "Só o papel", defaultValue: false } })
