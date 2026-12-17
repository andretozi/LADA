# LADA: site da Liga Acadêmica de Direito Ambiental (PUC-SP)

Código e artes do site institucional. O site é montado e publicado no Framer; este repositório guarda os componentes e as artes da marca.

## Componentes (`componentes/`)

| Arquivo | O que faz |
|---|---|
| `Mundo.tsx` | O cenário inteiro do site: a serra com o nome LADA, o mergulho na mata com a rolagem e a luz que muda em cada seção, com vaga-lumes, araras e bichos que passam (borboletas são opcionais, desligadas) |
| `IguanaViva.tsx` + `iguana.bin` | Iguana 3D que anda pela tela, pula no cursor, fica pendurada até cansar e cai |
| `Menu.tsx` | Menu de vidro flutuante, com rolagem suave até as seções e passagem em anéis para a entrada; qualquer link para `#quero-participar` abre a ficha de inscrição |
| `TextoLuz.tsx` | Texto formado por pontos de vagalume. Fora da página: as frases agora fazem parte da `ArvoreLuz` |
| `Eixos.tsx` | "O que fazemos" em quatro nomes grandes. Fora da página: os ícones agora ficam nos galhos da `ArvoreLuz` |
| `ArvoreLuz.tsx` | A figueira da LADA, em 3D (WebGL), guiada pela rolagem nos dois sentidos: cada letra das frases de Quem somos vem do fundo da tela dentro de um broto que se abre em folhas e florzinhas claras, sobre um rio, uma mata e uma muda; a muda vira a árvore, com "O que fazemos" na copa, Visão e Missão nos galhos, Valores na raiz e os links das redes embaixo da terra. Árvores, sub-bosque, pedras e folhas da copa vêm de `arte/mata` (`mata`, `chao`, `tufos` e `folhas`) Subindo a página, tudo se desfaz |
| `EstanteLivros.tsx` | Estante em que cada integrante é um livro que abre e folheia. `Galhos.tsx`, a folhagem das laterais, está escondido na página |
| `Acervo.tsx` | A página de pesquisa da produção. O acervo é um tronco sem fim que se arrasta para os lados: cada trecho é um ano, entalhado na casca, e cada publicação é uma folha (a forma diz o tipo). O tronco cresce sozinho, então nunca falta espaço. Uma régua embaixo mostra o ano em que se está. O ícone de filtro abre uma folha de herbário com tipo, ano e índice remissivo; ao lado fica o ordenar. Embaixo, a lista com resumo, PDF e referência em ABNT para copiar. Artes em `arte/mata` (`tronco`, `ramos`, `folhas-acervo` e `papel-filtro`) |
| `PublicacaoCMS.tsx` | Leva cada item da coleção "Publicações" do CMS do Framer para o `Acervo`. Fica numa lista escondida da seção Produção |
| `RevistaCapa.tsx` | Exemplar 3D avulso da revista. Fora da página: a edição atual agora é uma das folhas do `Acervo` |
| `GloboFotos.tsx` | Globo feito só das fotos: rolar, arrastar, clicar ou ver em mural. No fim, as fotos se desfazem em vagalumes que formam os anéis do calendário. O título mede o espaço livre e nunca fica por baixo do globo |
| `Agenda.tsx` | O ano como anéis de uma árvore: cada atividade é um broto, e dá para girar, clicar e salvar a data (.ics) |
| `JardimVintage.tsx` | Flores de aquarela que brotam por onde o cursor passa e somem sozinhas depois de alguns segundos (`vida`, `maximo`), só em Faça Parte e Contato |
| `FolhaHerbario.tsx` | O papel antigo da ficha de inscrição |
| `Entrada.tsx` | Telas `/entrar` e `/cadastro` (campo "Tela" no painel): a iguana da marca caça um vagalume. Ele escreve os textos com luz, a língua se estica e vira os campos, e no fim fica presa num tronco caído até a pessoa entrar ou sair da página. O botão Entrar é um enxame de vagalumes que sai do tronco. Os olhos se fecham na senha. No cadastro são três campos, e ela alcança o vagalume. São só as telas: ainda não existe login por trás, e nada é enviado nem guardado |
| `CorNoEditor.tsx` | Cor de apoio que aparece só no editor do Framer, para o texto escuro continuar legível ao editar |

`iguana.bin` é o modelo 3D, carregado pelo site ao vivo direto deste repositório (jsDelivr). Não apague. Para refazer o modelo: `ferramentas/iguana-malha.py`.

No Framer, cada componente tem campos no painel da direita: não é preciso mexer no código para trocar nomes, fotos, datas ou PDFs.

## Entrar com Google

O botão já está nas telas `/entrar` e `/cadastro`. Para ligar de verdade:

1. No [Google Cloud](https://console.cloud.google.com/apis/credentials), criar um ID do cliente OAuth do tipo "Aplicativo da Web", com o endereço do site em "Origens JavaScript autorizadas".
2. No Framer, colar o ID em "Google ID", nas páginas `/entrar` e `/cadastro`. O botão oficial do Google aparece sozinho.
3. Opcional: em "Só e-mails de", limitar a um domínio, como o da faculdade.

Isso identifica a pessoa na tela, mas não protege conteúdo: para uma área realmente restrita é preciso um serviço que confira o login (como Supabase, Firebase ou Memberstack).

## Artes (`arte/`)

`estante/` traz madeira, lombadas, capas e papel. `mata/` traz as camadas do mergulho na floresta. `bichos/` traz as silhuetas, as araras e a borboleta. `papel/` traz a folha de herbário. As artes de mata, bichos e papel foram geradas por IA.

## Marca (`marca/`)

Selo e ícones traçados em SVG a partir do manual de identidade, ladrilhos, escamas e a ilustração da cabeça da iguana.

Cores da LADA: Mata `#173323`, Musgo `#2C4934`, Linho `#F4EFE3`, Bordô `#5E1F22`, Ouro Velho `#BF9B5E`, Ouro escuro `#7E6030`.
Fontes: Cormorant Garamond (títulos) e Jost (textos).

## Como publicar um artigo novo

1. No Framer, abra **CMS** e a coleção **Publicações**.
2. Clique em **New item** e preencha Título, Autoria, Tipo, Tema, Ano, Resumo, Palavras-chave e o PDF (ou um link).
3. Publique o site.

A folha nova no tronco, os filtros, o índice remissivo e a referência em ABNT aparecem sozinhos. Não é preciso mexer na página nem criar capa.
Autoria: nome e sobrenome, separados por ponto e vírgula. Palavras-chave: também separadas por ponto e vírgula. Só uma publicação deve ficar marcada como edição atual.
