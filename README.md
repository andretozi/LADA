# LADA: site da Liga Acadêmica de Direito Ambiental (PUC-SP)

Código e artes do site institucional. O site é montado e publicado no Framer; este repositório guarda os componentes e as artes da marca.

## Componentes (`componentes/`)

| Arquivo | O que faz |
|---|---|
| `Paisagem.tsx` | Fundo do site: uma mata só, do amanhecer à noite, que muda com a rolagem, com neblina e vaga-lumes |
| `Abertura.tsx` | O nome LADA atrás das copas, com profundidade na rolagem e no cursor |
| `Menu.tsx` | Menu de vidro flutuante com o selo da LADA e lente que desliza entre os itens |
| `IguanaViva.tsx` + `iguana.bin` | Iguana 3D pequena que anda pela tela, segue o cursor, escala, tropeça e cai |
| `EstanteLivros.tsx` | Estante com várias prateleiras: cada integrante é um livro, que abre e folheia para a frente e para trás |
| `GloboFotos.tsx` | Globo feito só das fotos: rolar, arrastar, clicar ou ver em mural |
| `Agenda.tsx` | Folhinha de parede, ano por estações e mês clicável, com botão que salva a data (.ics) |
| `Acervo.tsx` | Busca e filtros da produção científica, com citação para copiar |
| `RevistaCapa.tsx` | Exemplar 3D da Revista LADA, que abre a capa ao passar o cursor |
| `RastroFlores.tsx` | Flores da Mata Atlântica brotam por onde o cursor passa (só em Faça Parte e Contato) |
| `FundoSecao.tsx` | Fundo de seção com bordas que se dissolvem em névoa |

`iguana.bin` é o modelo 3D, carregado pelo site ao vivo direto deste repositório (jsDelivr). Não apague. Para refazer o modelo: `ferramentas/iguana-malha.py`.

No Framer, cada componente tem campos no painel da direita: não é preciso mexer no código para trocar nomes, fotos, datas ou PDFs.

## Artes (`arte/`)

Madeira, lombadas, capas, miolo de papel, folhinha e copas das árvores usadas nos componentes. As fotos de fundo (serra, mata, rio, noite, clareira) foram geradas por IA e ficam no projeto do Framer.

## Marca (`marca/`)

Selo e ícones traçados em SVG a partir do manual de identidade, ladrilhos, escamas e a ilustração da cabeça da iguana.

Cores da LADA: Mata `#173323`, Musgo `#2C4934`, Linho `#F4EFE3`, Bordô `#5E1F22`, Ouro Velho `#BF9B5E`, Ouro escuro `#7E6030`.
Fontes: Cormorant Garamond (títulos) e Jost (textos).
