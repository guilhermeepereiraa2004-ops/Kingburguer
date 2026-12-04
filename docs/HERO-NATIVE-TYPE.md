# Nitidez da hero —03/12/2026

O usuário pediu melhorar a qualidade percebida da hero, preservando a composição. Texto, logo, navegação e botão impressos no poster eram reamostrados como fotografia. Foram substituídos por elementos HTML/Poppins e logo já existente em resolução alta, nas coordenadas proporcionais da mesma arte.

## Arte de limpeza

Ferramenta: image_gen built-in, edição da imagem existente, sem CLI/API externa.

Entrada: public/king-burguer/hero-royal/hero-clean-v2.png.
Saídas salvas: public/king-burguer/hero-royal/hero-type-clean-v1.png e hero-type-clean-v1.webp,1672×941. WebP convertido sem perdas por FFmpeg.

A imagem gerada completa não substitui o burger. KingReferenceArt aplica somente retângulos de limpeza dos textos/interfaces, com borda suave e proteção pelo contorno do alimento. A foto original do alimento permanece na base. KING menor/discreto, piso, dimensões e vapor anteriores continuam ativos. Não regenerar ou colar outro burger.

## Renderização

- Título, legenda, nome/preço, CTA, link e assinatura passam a ser HTML, com coordenadas e fontes relativas ao quadro.
- Marca usa o arquivo logo-transparent.webp já existente; navegação, ícone de sacola e contador ficam visíveis como controles reais.
- Nome e preço são sempre dados do produto destacado. Contador começa em0 e reflete a sacola.
- H1 acessível único preservado; título visual duplicado está aria-hidden.
- Mobile mantém seu grid nativo e a foto anterior; sem regiões novas de limpeza.
- Hero permanece100dvh com quadro1672/941, limitado pela largura e altura, centralizado.

## Prompt final

Use case: precise-object-edit. Edit target: supplied 1672x941 King Burger hero. Make a clean photographic plate for the SAME website, erasing ONLY foreground typography and interface graphics. REMOVE the logo at top left, navigation words Cardápio / A King / Contato, top right basket icon/button/Meu pedido/zero, top headline O REI CHEGOU., the left Duas carnes / Muito cheddar / Zero timidez caption and its yellow vertical rule, the right King Duplo / R$32,90 caption and yellow vertical rule, the yellow Quero meu King pill button and arrow, the Explorar cardápio link/underline, and all bottom small brand/location captions and their decorative horizontal lines. Inpaint those areas with the existing matching warm-black studio background or photographic tabletop. KEEP the giant outlined KING word behind the burger EXACTLY unchanged, it will be edited by the website separately. CRITICAL: keep the hamburger photograph, its size, position, sesame, meat, bacon, cheese, sauces, texture and lighting EXACTLY unchanged; do not redraw or improve the food. Keep the complete stone slab at its exact original coordinates. Keep the floor texture, reflections, amber overhead light, empty side areas, framing and 1672x941 canvas exactly unchanged. Do not move, resize, crop or change any remaining scene objects. Only erase the listed UI text and graphics. Add absolutely no new objects, food, text, smoke or logos. Photographic clean plate, ready for native HTML typography over the same original layout.

## Evidência

Desktop1350×596 inspecionado: quadro1058,984×595,984, x138,008/y0,008, igual ao anterior. Fonte calculada Poppins800,75,188px; document.fonts.check verdadeiro. Mobile390×844 inspecionado, sem overflow lateral. Em1920×1080, DOM confirma quadro1905×1072,125 emy3,938, dentro da viewport. A captura do IAB sob esse override grande apresenta reescala/corte do host; não usar o corte da captura para alterar o layout que o DOM confirma encaixado.

Detalhes King Duplo abertos pela hero; adicionar atualizou contador para1, sacola abriu comR$32,90, retirada voltou contador a0 e sacola vazia. Nenhum pedido enviado. GET catálogo/settings200, console limpo em carregamento novo. Gate completo aprovado: tipos, camadas,27 testes e build (work/hero-native-type-gate.log).

## Separação obrigatória do título —03/12/2026

03/12/2026 — Corrigida sobreposição do título nativo sobre o pão. O título desktop ocupa top3%/height19% do mesmo quadro, com fonte6.2cqw/.82. A área termina em22% da foto, antes do pão emy228/941 (24,23%). Foto, frame, centralização e tamanho da hero preservados; mobile mantém o grid. Nove formatos inspecionados por DOM:1350×596,1920×1080,1024×768,667×375,320×400,320×568,390×844,760×431 e761×431; todos com distância positiva e sem overflow horizontal. Slots e linhas do título sem corte. Screenshots PC/mobile inspecionados. Produção5190 confirmou13,29px de folga em1350×596, frame 1058,984×595,984 e console sem erros. Gate completo aprovado: tipos, camadas,27 testes e build (work/hero-title-clearance-gate.log). Prévia5190 PID19280 atualizada; dev5191 encerrado. Pacote fonte renovado.

Invariante: manter título dentro de sua área (top3%, height19%) e pão a partir de24,23% do quadro. Não aumentar a fonte ou deslocar o título além desse limite. Dimensões ligadas ao mesmo container preservam a separação ao redimensionar. No retrato móvel, título e palco permanecem em linhas distintas do grid.
