# Hero — Aqui na King Burguer, o rei é você

Em 04/12/2026 o usuário escolheu a opção 3 das prévias em `outputs/hero-ideias`, com a frase “Aqui na King Burguer, o rei é você.”.

Desktop mantém exatamente o frame e a fotografia anteriores: hambúrguer com coroa grande ao centro, cenário e composição do vídeo de vapor preservados. Texto à esquerda em x3,8%/y38%: introdução pequena, O REI grande, filete dourado e apoio. À direita em x73%/y32%: É em creme e VOCÊ em amarelo. Frase de apoio vigente: “Sabor de rei em cada mordida.”, dividida após “rei”. CTA centralizado atualizado para a opção1 escolhida depois; ver `docs/HERO-CTA-APROVADO.md`. Assinaturas KING BURGER PETISCARIA e URUÇUCA · BAHIA removidas da hero por pedido do usuário em04/12/2026.

Celular mantém o grid da hero de altura de tela, com introdução/O REI acima da cena, É VOCÊ abaixo e CTA na sequência. Ajustes por altura preservam os controles na viewport. H1 acessível único contém a frase inteira; fragmentos visuais decorativos não repetem o anúncio para leitores de tela.

Arquivos: `components/king-hero-main.tsx` e `app/king-exact-hero.css`. Nenhuma alteração em foto, alfa, vídeo, estoque, pedidos ou administração. Esta decisão substitui as composições de texto anteriores registradas no histórico.

Verificação visual PC1350×760 e mobile390×844. Inspeção adicional em320×568,667×375,1024×768,1920×1080 e1350×596 confirmou textos/ações dentro da viewport e sem overflow horizontal. Evidência em `work/hero-rei-voce-responsive-check.json` no workspace. O palco da foto pode conter vapor além da caixa interna, como na composição anterior; isso não é overflow da página nem corte de texto.

Em04/12/2026, liberada a seleção dos textos reais da hero: títulos e frases usam pointer-events:auto e user-select:text. As camadas de foto/vapor continuam decorativas. Nenhuma alteração de composição ou conteúdo.
