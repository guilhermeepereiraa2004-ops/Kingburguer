# Fotos do cardápio mais suculentas

04/12/2026 — Pedido do usuário: melhorar qualidade e suculência mantendo os mesmos hambúrgueres.

Ferramenta: image_gen integrada da OpenAI, quatro edições independentes a partir das fotografias atuais previamente inspecionadas. Sem ElevenLabs, API ou CLI de geração. Cada edição mantém a identidade da receita, montagem e quantidade de carnes. Batata King acompanha o tratamento fotográfico do conjunto.

Composição quadrada, alimento completo, fundo escuro e mesa preservados. Carne com umidade natural, queijo cremoso, pão com microtextura mais suave, vegetais frescos. Sem coroa, texto ou novos ingredientes. Originais preservados; versões novas com sufixo -juicy-v2.

Resolução nativa das quatro edições:1254×1254, mesma dimensão nominal das originais. Melhoria visual por edição da fotografia, sem alegar aumento de resolução óptica ou simples upscale. PNGs originais das gerações copiados ao projeto; derivados WebP lossless com RGB verificado idêntico. O catálogo usa PNG, conforme seu contrato existente; Next Image entrega tamanhos responsivos com qualidade90 nos cards e detalhes. O restante continua com a qualidade padrão75; allowlist explícita [75,90] no next.config.ts.

Nenhuma mudança de receita, nome, preço, layout, hero, vapor ou regras de negócio. Catálogo continua demonstrativo. Fotos atualizadas na persistência local pela API administrativa existente, preservando todos os outros campos e o restante do estado por comparação estrutural.

## Assets

- `public/king-burguer/produtos/king-duplo-juicy-v2.png` e `.webp`: 1254×1254, conversão WebP sem perdas verificada.
- `public/king-burguer/produtos/king-bacon-juicy-v2.png` e `.webp`: 1254×1254, conversão WebP sem perdas verificada.
- `public/king-burguer/produtos/king-classico-juicy-v2.png` e `.webp`: 1254×1254, conversão WebP sem perdas verificada.
- `public/king-burguer/produtos/batata-king-juicy-v2.png` e `.webp`: 1254×1254, conversão WebP sem perdas verificada.

## Prompts finais

### king-duplo

Entrada: `public/king-burguer/produtos/king-duplo.png` (alvo da edição, não substituída).

Use case: precise-object-edit. Edit the supplied product photograph itself for an upscale Brazilian burger menu. Keep the SAME recognizable sandwich: exact layer order, ingredient types, patty count, bun shape, overall height/width proportions, front camera angle and centered square framing. Keep the whole product visible with similar margins and the nearly black warm studio backdrop and dark tabletop. Upgrade food photography quality: naturally juicy freshly griddled beef with tender irregular browned crust and tiny realistic moisture highlights; creamy gently melted cheese with soft rounded folds; soft freshly baked brioche with fine smooth natural pores and restrained egg-wash highlights; realistic crisp bacon, fresh vegetables, rich sauce. Make it inviting and succulent but physically believable. Refine microtexture and lighting, remove harsh crunchy/cracked/oversharpened AI texture. Soft warm key light and subtle fill revealing the dark meat, accurate colors without excessive orange saturation, crisp focus on all food layers. Premium real food photograph, not CGI. No new ingredients, no extra patties, no crown, no text, no watermark, no utensils, no hands, no added dramatic smoke. Output a high-detail square photograph at the highest available native resolution, ideally 1536x1536 or higher. Do not merely enlarge the old raster.
Identity: King Duplo. EXACTLY TWO beef patties with melted cheddar on each, crisp wavy bacon above the upper cheddar, pickle slices and caramelized onion under herb-speckled house sauce and the sesame top bun; sauce over the bottom bun. No lettuce or tomato. Preserve this double burger and its original generous build.

### king-bacon

Entrada: `public/king-burguer/produtos/king-bacon.png` (alvo da edição, não substituída).

Use case: precise-object-edit. Edit the supplied product photograph itself for an upscale Brazilian burger menu. Keep the SAME recognizable sandwich: exact layer order, ingredient types, patty count, bun shape, overall height/width proportions, front camera angle and centered square framing. Keep the whole product visible with similar margins and the nearly black warm studio backdrop and dark tabletop. Upgrade food photography quality: naturally juicy freshly griddled beef with tender irregular browned crust and tiny realistic moisture highlights; creamy gently melted cheese with soft rounded folds; soft freshly baked brioche with fine smooth natural pores and restrained egg-wash highlights; realistic crisp bacon, fresh vegetables, rich sauce. Make it inviting and succulent but physically believable. Refine microtexture and lighting, remove harsh crunchy/cracked/oversharpened AI texture. Soft warm key light and subtle fill revealing the dark meat, accurate colors without excessive orange saturation, crisp focus on all food layers. Premium real food photograph, not CGI. No new ingredients, no extra patties, no crown, no text, no watermark, no utensils, no hands, no added dramatic smoke. Output a high-detail square photograph at the highest available native resolution, ideally 1536x1536 or higher. Do not merely enlarge the old raster.
Identity: King Bacon. EXACTLY ONE thick beef patty with melted cheddar, generous wavy crisp bacon immediately above it, herb-speckled house sauce under sesame top bun. Beneath the patty preserve the tomato slices, green curly lettuce and sauce on the bottom bun. No extra beef or pickles or onions. Preserve this same bacon burger.

### king-classico

Entrada: `public/king-burguer/produtos/king-classico.png` (alvo da edição, não substituída).

Use case: precise-object-edit. Edit the supplied product photograph itself for an upscale Brazilian burger menu. Keep the SAME recognizable sandwich: exact layer order, ingredient types, patty count, bun shape, overall height/width proportions, front camera angle and centered square framing. Keep the whole product visible with similar margins and the nearly black warm studio backdrop and dark tabletop. Upgrade food photography quality: naturally juicy freshly griddled beef with tender irregular browned crust and tiny realistic moisture highlights; creamy gently melted cheese with soft rounded folds; soft freshly baked brioche with fine smooth natural pores and restrained egg-wash highlights; realistic crisp bacon, fresh vegetables, rich sauce. Make it inviting and succulent but physically believable. Refine microtexture and lighting, remove harsh crunchy/cracked/oversharpened AI texture. Soft warm key light and subtle fill revealing the dark meat, accurate colors without excessive orange saturation, crisp focus on all food layers. Premium real food photograph, not CGI. No new ingredients, no extra patties, no crown, no text, no watermark, no utensils, no hands, no added dramatic smoke. Output a high-detail square photograph at the highest available native resolution, ideally 1536x1536 or higher. Do not merely enlarge the old raster.
Identity: King Clássico. EXACTLY ONE thick beef patty. Preserve the ORIGINAL exact layer order from top to bottom: sesame brioche top bun, herb-speckled house sauce, curly green lettuce, red tomato slices, pickle slices, melted cheese, grilled beef patty, house sauce, bottom brioche. No bacon, no onion, no extra meat. Preserve same silhouette and recognizable salad burger. Make the beef tender and juicy, the cheese creamy, vegetables fresh and the bun soft rather than crackled.

### batata-king

Entrada: `public/king-burguer/produtos/batata-king.png` (alvo da edição, não substituída).

Use case: precise-object-edit. Edit the supplied Batata King menu photograph. Keep EXACTLY the same dish and composition: golden thick-cut straight french fries heaped in the same round matte black bowl, covered with warm creamy orange cheddar sauce and small crispy bacon pieces. Same ingredients only, same bowl shape, front slightly elevated camera view, same centered square framing, fully visible bowl, nearly black warm studio background and dark tabletop. Improve it into premium realistic food photography: fries with delicate crisp golden edges and tender potato interiors, rich glossy but not plastic melted cheddar flowing naturally between fries, convincing reddish-brown crisp bacon with tiny natural highlights. Bright soft warm light with gentle fill, neutral edible colors, sharp natural detail without crunchy oversharpening or artificial cracked textures. Generous, fresh and mouth-watering. Keep original quantities and placement broadly recognizable. No garnish, herbs, extra sauces, drinks, burgers, text, watermark, utensils, hands or added dramatic smoke. Highest available native resolution, ideally1536x1536 or higher. Do not merely enlarge old pixels.

## Verificação

Gate completo aprovado: TypeScript, camadas,27 testes e build, work/menu-juicy-gate.log. O primeiro gate detectou que o contrato do catálogo exige PNG; referências ajustadas para os PNGs nativos, sem relaxar testes. Fotos novas1350×900 e390×844 inspecionadas no cardápio, e foto Duplo ampliada inspecionada. Quatro imagens carregadas, object-fit contain, opacity1, sem overflow horizontal; URLs confirmadas com -juicy-v2 e q90 nos cards/detalhes. Admin conferido, quatro fotos novas carregadas; console da loja/painel sem erros ou avisos. Cadastro local atualizado pela API existente e comparado estruturalmente: somente image mudou, demais campos/estado preservados. Painel com zero pedidos. Revisão React: apenas props quality nos dois componentes, sem novos efeitos, estado, listeners ou dependências. Prévia otimizada5190 PID2700 atualizada; ZIP renovado. Sem commit/push ou deploy. Evidência por DOM em work/menu-juicy-browser-check.json; metadados/RGB em work/menu-juicy-asset-check.json.
