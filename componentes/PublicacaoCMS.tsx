// Ponte entre a coleção "Publicações" do CMS e a página de pesquisa. Fica dentro de uma lista escondida, repetida uma vez por publicação:
// cada cópia recebe os campos de um item e os entrega ao Acervo. O texto também fica no código da página, para os buscadores lerem.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

interface Props { titulo: string; slug: string; autoria: string; tipo: string; tema: string; ano: string; resumo: string; palavras: string; onde: string; pdf?: string; link?: string; atual: boolean; citacao: string; style?: React.CSSProperties }

/**
 * PublicacaoCMS
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function PublicacaoCMS({ titulo, slug, autoria, tipo, tema, ano, resumo, palavras, onde, pdf, link, atual, citacao, style }: Props) {
    const chave = React.useId()
    React.useEffect(() => {
        if (!titulo) return
        const w = window as any, r = (w.__ladaAcervo = w.__ladaAcervo || { itens: new Map(), avisa: new Set() })
        const avisa = () => { if (r.vez) return; r.vez = true; queueMicrotask(() => { r.vez = false; r.avisa.forEach((f: () => void) => f()) }) } // muitas publicações, um aviso só
        r.itens.set(chave, { slug, title: titulo, authors: autoria || "", kind: tipo || "Artigo", theme: tema || "", year: String(ano || ""), abstract: resumo || "", words: palavras || "", where: onde || "", file: pdf || "", link: link || "", current: !!atual, citation: citacao || "" }); avisa()
        return () => { r.itens.delete(chave); avisa() }
    }, [titulo, slug, autoria, tipo, tema, ano, resumo, palavras, onde, pdf, link, atual, citacao])
    return <article aria-hidden style={{ ...style, overflow: "hidden" }}><h3>{titulo}</h3><p>{[autoria, tipo, tema, ano, onde].filter(Boolean).join(", ")}</p><p>{resumo}</p></article>
}
PublicacaoCMS.displayName = "Publicação do CMS"
PublicacaoCMS.defaultProps = { titulo: "", slug: "", autoria: "", tipo: "Artigo", tema: "", ano: "", resumo: "", palavras: "", onde: "", pdf: "", link: "", atual: false, citacao: "" }
addPropertyControls(PublicacaoCMS, {
    titulo: { type: ControlType.String, title: "Título" },
    slug: { type: ControlType.String, title: "Endereço" },
    autoria: { type: ControlType.String, title: "Autoria" },
    tipo: { type: ControlType.String, title: "Tipo" },
    tema: { type: ControlType.String, title: "Tema" },
    ano: { type: ControlType.String, title: "Ano" },
    resumo: { type: ControlType.String, title: "Resumo", displayTextArea: true },
    palavras: { type: ControlType.String, title: "Palavras-chave" },
    onde: { type: ControlType.String, title: "Volume e páginas" },
    pdf: { type: ControlType.File, title: "PDF", allowedFileTypes: ["pdf"] },
    link: { type: ControlType.Link, title: "Link" },
    atual: { type: ControlType.Boolean, title: "Edição atual" },
    citacao: { type: ControlType.String, title: "Citação pronta", displayTextArea: true },
})
