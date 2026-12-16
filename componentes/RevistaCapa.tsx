// Revista LADA: exemplar com espessura de verdade. Passe o cursor e a capa se abre; o brilho acompanha a luz.
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Jost", "Helvetica Neue", sans-serif'
interface Props { foto?: { src?: string; srcSet?: string; alt?: string }; nome: string; edicao: string; tema: string; chamadas: string; link?: string; style?: React.CSSProperties }
/**
 * Revista
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RevistaCapa({ foto, nome = "Revista LADA", edicao = "Edição nº [00]", tema = "[Tema da edição]", chamadas = "", link, style }: Props) {
    const ref = React.useRef<HTMLDivElement>(null), [W, setW] = React.useState(380)
    const est = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.export
    React.useLayoutEffect(() => { const e = ref.current; if (!e) return; const m = () => setW(e.offsetWidth || 380); m(); const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect() }, [])
    const w = Math.min(W * 0.84, 400), h = w * 1.34, itens = (chamadas || "[Título do artigo]\n[Título do artigo]\n[Título do artigo]").split("\n").filter(Boolean)
    const mv = (e: React.PointerEvent) => { if (est) return; const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; const s = ref.current!.style; s.setProperty("--rx", `${(0.5 - y) * 7}deg`); s.setProperty("--ry", `${-16 + x * 10}deg`); s.setProperty("--lx", `${x * 100}%`); s.setProperty("--ly", `${y * 100}%`) }
    const sai = () => { const s = ref.current!.style; s.setProperty("--rx", "0deg"); s.setProperty("--ry", "-16deg") }
    const T: any = link ? "a" : "div"
    return (
        <div ref={ref} className="lada-rv" style={{ width: "100%", display: "flex", justifyContent: "center", padding: `${w * 0.05}px 0 ${w * 0.12}px`, boxSizing: "border-box", perspective: 1500, ...style }}>
            <style>{`
.lada-rv .ex{transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,-16deg));transition:transform .35s cubic-bezier(.2,.7,.2,1);transform-style:preserve-3d}
.lada-rv .cp{transform-origin:0 50%;transition:transform .7s cubic-bezier(.3,.7,.2,1);transform-style:preserve-3d}
.lada-rv .alvo{display:block;position:relative;text-decoration:none;color:inherit;outline:none}.lada-rv .alvo:focus-visible{outline:2px solid #7E6030;outline-offset:10px;border-radius:6px}
@media(hover:hover){.lada-rv .alvo:hover .cp{transform:rotateY(-34deg)}}.lada-rv .alvo:focus-visible .cp{transform:rotateY(-34deg)}`}</style>
            <T className="alvo" {...(link ? { href: link, target: "_blank", rel: "noopener noreferrer", "aria-label": `${nome}, ${edicao}: ler a edição` } : {})} onPointerMove={mv} onPointerLeave={sai} style={{ width: w, height: h }}>
                <div className="ex" style={{ position: "absolute", inset: 0 }}>
                    <div style={{ position: "absolute", inset: "2% -3% -3% 3%", boxShadow: "0 40px 60px -12px rgba(38,44,24,.5),18px 22px 34px -6px rgba(38,44,24,.35)", transform: "translateZ(-16px)" }} />
                    {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", inset: 0, background: i % 2 ? "#e9e3d4" : "#fbf8f0", transform: `translate3d(${(5 - i) * 1.1}px,${(5 - i) * 0.5}px,${-12 + i * 2}px)`, borderRadius: "1px 3px 3px 1px", boxShadow: "0 0 1px rgba(60,50,30,.5)" }} />)}
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#d9d2c0,#fbf8f0 14%)", borderRadius: "1px 3px 3px 1px", padding: "13% 11% 8% 16%", boxSizing: "border-box", color: "#173323" }}>
                        <div style={{ font: `600 ${w * 0.082}px/1.1 ${SERIF}` }}>Nesta edição</div>
                        {itens.slice(0, 4).map((t, i) => <div key={i} style={{ font: `500 ${w * 0.047}px/1.3 ${SERIF}`, borderTop: "1px solid rgba(23,51,35,.25)", padding: "5.5% 0", marginTop: i ? 0 : "9%" }}>{t}</div>)}
                    </div>
                    <div className="cp" style={{ position: "absolute", inset: 0, transformOrigin: "0 50%" }}>
                        <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "2px 4px 4px 2px", background: "#2C4934", color: "#F4EFE3", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", boxShadow: "0 0 1px rgba(0,0,0,.6)" }}>
                            {foto?.src && <img src={foto.src} srcSet={foto.srcSet} sizes="420px" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
                            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(12,29,20,.5),transparent 34%,transparent 52%,rgba(12,29,20,.8))" }} />
                            <div style={{ position: "absolute", left: "7.5%", right: "7.5%", top: "5.5%", font: `600 ${w * 0.158}px/.9 ${SERIF}`, letterSpacing: "-.02em", whiteSpace: "nowrap" }}>{nome}</div>
                            <div style={{ position: "absolute", left: "7.5%", right: "7.5%", bottom: "6.5%" }}>
                                <div style={{ font: `600 ${w * 0.094}px/1.06 ${SERIF}`, textWrap: "balance" } as any}>{tema}</div>
                                <div style={{ font: `400 ${Math.max(13, w * 0.04)}px/1.3 ${SANS}`, marginTop: "4%", display: "flex", justifyContent: "space-between" }}><span>{edicao}</span><span>PUC-SP</span></div>
                            </div>
                            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at var(--lx,28%) var(--ly,12%),rgba(255,255,255,.34),transparent 46%)", mixBlendMode: "soft-light" }} />
                            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,rgba(0,0,0,.34),rgba(255,255,255,.2) 2.2%,rgba(0,0,0,.16) 4.2%,transparent 8%)" }} />
                        </div>
                        <div style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", background: "linear-gradient(270deg,#d5cebc,#f6f2e6 12%)", borderRadius: "4px 2px 2px 4px" }} />
                    </div>
                </div>
            </T>
        </div>
    )
}
RevistaCapa.displayName = "Revista"
addPropertyControls(RevistaCapa, {
    foto: { type: ControlType.ResponsiveImage, title: "Capa" },
    nome: { type: ControlType.String, title: "Nome", defaultValue: "Revista LADA" },
    edicao: { type: ControlType.String, title: "Edição", defaultValue: "Edição nº [00]" },
    tema: { type: ControlType.String, title: "Tema", defaultValue: "[Tema da edição]" },
    chamadas: { type: ControlType.String, title: "Artigos", displayTextArea: true, defaultValue: "", description: "Um por linha, aparece ao abrir a capa." },
    link: { type: ControlType.Link, title: "PDF ou link" },
})
