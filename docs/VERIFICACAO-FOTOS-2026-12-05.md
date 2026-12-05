# Carregamento das fotos —05/12/2026

Verificação executada no site e no admin publicados em https://kingburguer-ebon.vercel.app, versão c0ab059.

## Resultado

Nenhuma imagem quebrada ou erro de carregamento foi encontrado.

| Superfície | Imagens no DOM avaliadas | Carregadas |
|---|---:|---:|
| Site PC1280×720 | 81 | 81 |
| Admin PC1280×720 | 77 | 77 |
| Site celular390×844 | 81 | 81 |
| Admin celular390×844 | 76 visíveis | 76 |

O site inclui as76 fotos de produtos, três cenas A King e duas logos. O admin desktop inclui76 fotos e a logo lateral. No celular essa logo está intencionalmente oculta com a sidebar; as76 fotos do cadastro foram verificadas.

As páginas foram percorridas até o final para disparar o carregamento sob demanda. Todas as imagens terminaram com complete=true, naturalWidth>0 e naturalHeight>0. Não se considerou uma imagem ainda pendente como carregada. Nenhum erro ou aviso nos consoles dos quatro contextos.

## Arquivos e versões ampliadas

Além da navegação real, as76 versões de fotos ampliadas do otimizador (640px, qualidade90, parâmetros utilizados nos detalhes) retornaram200, Content-Type de imagem e foram completamente decodificadas. Também passaram as duas imagens WebP da hero e os ícones de instalação192/512px:80 verificações HTTP/decodificação, zero falhas. Abertura de detalhes pela UI conferida com Kids.

No admin foi usada a conta do proprietário somente para leitura. Nenhum produto, estoque, preço ou pedido foi alterado. A sessão utilizada foi encerrada ao fim.

## Evidências

No workspace: work/image-load-check/{browser-images.json,browser-console.json,optimized-results.json,optimized.log,summary.json}. Prints em outputs/image-load-check/{site-pc.jpg,admin-pc.jpg,admin-mobile.jpg}. Os dados do relatório são caminhos públicos e informações técnicas das imagens; credenciais não foram salvas nesses artefatos.

Esta foi uma verificação de carregamento no navegador disponível e nas dimensões indicadas, com a publicação atual. Não houve alteração de código, novo build ou deploy nesta tarefa.
