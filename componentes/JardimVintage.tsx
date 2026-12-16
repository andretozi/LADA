// Jardim vintage: as flores de aquarela do componente HoverBloom (Framer Marketplace), que brotam por onde o cursor passa.
// Este invólucro entrega o movimento do ponteiro às flores mesmo quando há texto na frente e limpa o papel depois de um tempo parado.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import HoverBloom from "https://framerusercontent.com/modules/ozq7M3TDp7qmXZcAUqlJ/edD9kEAhgQmNlaN1VOrn/HoverBloom.js"

interface Props { paleta: string; quantidade: number; escala: number; forca: number; limpa: number; style?: React.CSSProperties }
/**
 * Jardim vintage
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function JardimVintage({ paleta = "mixed", quantidade = 9, escala = 1.15, forca = 0.92, limpa = 14, style }: Props) {
    const ref = React.useRef<HTMLDivElement>(null), [vez, setVez] = React.useState(0), [some, setSome] = React.useState(false)
    const estatico = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    React.useEffect(() => {
        if (estatico) return
        let dentro = false, ult = performance.now(), pintou = false, t = 0
        const passa = (e: PointerEvent) => {
            if (!e.isTrusted || !ref.current) return // só o movimento de verdade, não o que nós mesmos repassamos
            const host = ref.current.firstElementChild as HTMLElement | null; if (!host) return
            const b = ref.current.getBoundingClientRect(), esta = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom && e.clientY >= 0
            const manda = (tipo: string, extra = {}) => host.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType, pointerId: e.pointerId, ...extra }))
            if (esta && !dentro) { dentro = true; manda("pointerover", { relatedTarget: document.documentElement }) }
            if (esta) { manda(e.type === "pointerdown" ? "pointerdown" : "pointermove"); ult = performance.now(); pintou = true } else if (dentro) { dentro = false; manda("pointerout", { relatedTarget: document.documentElement }) }
        }
        const relogio = window.setInterval(() => { if (pintou && limpa > 0 && performance.now() - ult > limpa * 1000) { pintou = false; dentro = false; setSome(true); t = window.setTimeout(() => { setVez((v) => v + 1); setSome(false) }, 1900) } }, 1000)
        window.addEventListener("pointermove", passa, { passive: true }); window.addEventListener("pointerdown", passa, { passive: true })
        return () => { clearInterval(relogio); clearTimeout(t); window.removeEventListener("pointermove", passa); window.removeEventListener("pointerdown", passa) }
    }, [estatico, limpa])
    return (
        <div ref={ref} aria-hidden style={{ position: "relative", width: "100%", height: "100%", pointerEvents: "none", overflow: "hidden", opacity: some ? 0 : forca, transition: "opacity 1.8s ease", ...style }}>
            {!estatico && <HoverBloom key={vez} spawnOn="move" growthMode="upright" spawnRate={quantidade} maxBlooms={90} resetOnLeave={false} backgroundColor="#FFFFFF" paperTint="#F4EAD3" grid={false} gridSize={24} gridDotSize={1} gridColor="#CCCCCC" paletteMode={paleta} useCustomPalette={false} customPalette={[]} stemHue={96} stemSaturation={24} stemLightness={34} flowerSaturation={66} flowerLightness={62} bloomScale={escala} blur={0.5} watercolor={0.85} trailFade={0.08} style={{ width: "100%", height: "100%", backgroundColor: "transparent", boxShadow: "none", touchAction: "auto", pointerEvents: "none" }} />}
        </div>
    )
}
JardimVintage.displayName = "Jardim vintage (flores)"
addPropertyControls(JardimVintage, {
    paleta: { type: ControlType.Enum, title: "Paleta", options: ["mixed", "warm", "cool", "pink"], optionTitles: ["Mista", "Quente", "Fria", "Rosa"], defaultValue: "mixed" },
    quantidade: { type: ControlType.Number, title: "Quantidade", defaultValue: 9, min: 1, max: 30 },
    escala: { type: ControlType.Number, title: "Tamanho", defaultValue: 1.15, min: 0.4, max: 2.5, step: 0.05 },
    forca: { type: ControlType.Number, title: "Opacidade", defaultValue: 0.92, min: 0.1, max: 1, step: 0.02 },
    limpa: { type: ControlType.Number, title: "Limpa após", defaultValue: 14, min: 0, max: 120, unit: "s", description: "0 = as flores ficam para sempre." },
})
