# LADA: site da Liga Acadêmica de Direito Ambiental (PUC-SP)

Código e artes do site institucional. O site é montado e publicado no Framer; este repositório guarda os componentes e as artes da marca.

## Componentes (`componentes/`)

| Arquivo | O que faz |
|---|---|
| `Mundo.tsx` | O cenário inteiro do site: a serra com o nome LADA, o mergulho na mata com a rolagem e a luz que muda em cada seção, com vaga-lumes, araras, borboletas e bichos que passam |
| `IguanaViva.tsx` + `iguana.bin` | Iguana 3D que anda pela tela, pula no cursor, fica pendurada até cansar e cai |
| `Menu.tsx` | Menu de vidro flutuante, com rolagem suave até as seções e passagem em anéis para a entrada; qualquer link para `#quero-participar` abre a ficha de inscrição |
| `TextoLuz.tsx` | Texto que se acende palavra por palavra com a rolagem |
| `Eixos.tsx` | "O que fazemos": quatro nomes grandes com os desenhos da marca |
| `EstanteLivros.tsx` + `Galhos.tsx` | Estante em que cada integrante é um livro que abre e folheia, com folhagem nas laterais |
| `Acervo.tsx` e `RevistaCapa.tsx` | Busca da produção científica e exemplar 3D da revista |
| `GloboFotos.tsx` | Globo feito só das fotos: rolar, arrastar, clicar ou ver em mural |
| `Agenda.tsx` | O ano como anéis de uma árvore: cada atividade é um broto, e dá para girar, clicar e salvar a data (.ics) |
| `JardimVintage.tsx` | Flores de aquarela do componente HoverBloom (Framer Marketplace) por onde o cursor passa, só em Faça Parte e Contato |
| `FolhaHerbario.tsx` | O papel antigo da ficha de inscrição |
| `Entrada.tsx` | Tela `/entrar`: a iguana da marca caça um vagalume. Ele escreve os textos com luz, a língua se estica e vira os campos, e no fim fica presa num tronco caído até a pessoa entrar ou sair da página. O botão Entrar é um enxame de vagalumes que sai do tronco. Os olhos se fecham na senha. É só a tela: ainda não existe login por trás |
| `CorNoEditor.tsx` | Cor de apoio que aparece só no editor do Framer, para o texto escuro continuar legível ao editar |

`iguana.bin` é o modelo 3D, carregado pelo site ao vivo direto deste repositório (jsDelivr). Não apague. Para refazer o modelo: `ferramentas/iguana-malha.py`.

No Framer, cada componente tem campos no painel da direita: não é preciso mexer no código para trocar nomes, fotos, datas ou PDFs.

## Artes (`arte/`)

`estante/` traz madeira, lombadas, capas e papel. `mata/` traz as camadas do mergulho na floresta. `bichos/` traz as silhuetas, as araras e a borboleta. `papel/` traz a folha de herbário. As artes de mata, bichos e papel foram geradas por IA.

## Marca (`marca/`)

Selo e ícones traçados em SVG a partir do manual de identidade, ladrilhos, escamas e a ilustração da cabeça da iguana.

Cores da LADA: Mata `#173323`, Musgo `#2C4934`, Linho `#F4EFE3`, Bordô `#5E1F22`, Ouro Velho `#BF9B5E`, Ouro escuro `#7E6030`.
Fontes: Cormorant Garamond (títulos) e Jost (textos).
