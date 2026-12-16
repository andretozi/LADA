# LADA: site da Liga Acadêmica de Direito Ambiental (PUC-SP)

Código e artes do site institucional. O site é montado e publicado no Framer; este repositório guarda os componentes e as artes da marca.

## Componentes (`componentes/`)

| Arquivo | O que faz |
|---|---|
| `Mundo.tsx` | O cenário inteiro do site: a serra com o nome LADA, o mergulho na mata com a rolagem e a luz que muda em cada seção, com vaga-lumes, araras, borboletas e bichos que passam |
| `IguanaViva.tsx` + `iguana.bin` | Iguana 3D que anda pela tela, pula no cursor, fica pendurada até cansar e cai |
| `Menu.tsx` | Menu de vidro flutuante, com rolagem suave até as seções e passagem em anéis para a entrada; qualquer link para `#quero-participar` abre a ficha de inscrição |
| `TextoLuz.tsx` | Texto formado por pontos de vagalume, em cerca de 2 segundos, pronto quando chega ao centro da tela |
| `Eixos.tsx` | "O que fazemos": quatro nomes grandes com os desenhos da marca |
| `ArvoreLuz.tsx` | Visão, Missão e Valores como copa, tronco e raízes de uma árvore de luz; as raízes levam à Nossa rede, e cada ícone abre o Instagram do perfil |
| `EstanteLivros.tsx` + `Galhos.tsx` | Estante em que cada integrante é um livro que abre e folheia, com folhagem nas laterais |
| `Acervo.tsx` e `RevistaCapa.tsx` | Busca da produção científica e exemplar 3D da revista |
| `GloboFotos.tsx` | Globo feito só das fotos: rolar, arrastar, clicar ou ver em mural. No fim, as fotos se desfazem em vagalumes que formam os anéis do calendário |
| `Agenda.tsx` | O ano como anéis de uma árvore: cada atividade é um broto, e dá para girar, clicar e salvar a data (.ics) |
| `JardimVintage.tsx` | Flores de aquarela que brotam por onde o cursor passa, só em Faça Parte e Contato (componente próprio, com fundo transparente) |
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
