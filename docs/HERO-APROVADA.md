# Hero vigente — foto única com coroa integrada

Atualizado:04/12/2026. Fotografia vigente `burger-crown-juicy-v4-2x.webp`, ampliação determinística da mesma juicy-v4 (método/limites em `docs/HERO-SAME-PHOTO-2X.md`), refeita para mais suculência usando King Duplo do cardápio como referência. Máscara juicy-matte-v4 protege o alimento; origem/prompts em `docs/HERO-JUICY-PHOTO.md`. Texto vigente detalhado em `docs/HERO-REI-VOCE.md`: opção3 escolhida pelo usuário, com “Aqui na King Burguer, o rei é você.”. O usuário aprovou burger-crown-integrated-v2.png e pediu aplicá-la à hero. A versão natural-v3 restaura as superfícies desse mesmo enquadramento; o lanche e a coroa foram gerados juntos. Prompt e origem em docs/HERO-CROWN-INTEGRATED.md. A antiga coroa solta foi rejeitada e não deve ser remontada.

## Desktop

Hero100dvh; quadro1672/941 centralizado, limitado pela largura/altura. A escala e a posição da fotografia permanecem iguais. Uma imagem inteira, sem recortar/recompor o alimento. A foto aprovada possui fundo limpo. KING removido do fundo por pedido do usuário. A foto integrada permanece inteira, sem sobreposição de letras. Não sobrepor os fundos ou a comida das fotografias antigas.

Composição Poppins da opção3: introdução AQUI NA KING BURGUER e O REI à esquerda (left3,8%,top38%); É / VOCÊ à direita (left73%,top32%). Frase completa no H1 acessível. CTA centralizado segue a opção1 aprovada, com círculo escuro na seta; detalhes em `docs/HERO-CTA-APROVADO.md`. Não voltar ao título pequeno alinhado à navbar. Header e CTA mantêm os controles reais. As assinaturas inferiores da hero foram removidas em04/12/2026. Não exibir descrição, nome ou preço do King Duplo na hero.

## Mobile

Retrato até760px e altura acima de430px: grid com título, palco flexível, informações e ações. Introdução da marca e O REI acima da cena; É VOCÊ em destaque abaixo dela. Ajustes por altura mantêm CTA na tela; viewBox480 0 710 860 exibe coroa, comida e pedra. O fade usa coordenadas SVG0..860: transparente no topo, opaco a8% (antes da coroa), opaco até90%, transparente na base. O fade pertence à foto, para que barras de letterbox não deixem cortes horizontais. Não recortar a coroa pelo antigo viewBox de y190.

## Piso e vapor

As extensões de borda e piso usam a MESMA fotografia aprovada. Mantidos blur8px, sobreposição16px e feather0,7% nos extremos. Sem outra imagem de fundo sob o burger.

Vapor fino escolhido permanece um vídeo independente, com reprodução automática e sem botão de pausa, conforme pedido de04/12/2026. A reprodução é suspensa automaticamente fora da hero ou com a aba oculta para economizar recursos. Primeiro plano fotográfico protege comida e coroa; o vídeo permanece contínuo e somente vapor se movimenta. Mapeamento do vídeo mobile sincronizado com710/860 e origemy0. Não restaurar shader ou mover pixels da foto.

## Validação

03/12/2026 — Aplicada a foto aprovada burger-crown-integrated-v2.webp na hero PC/mobile. Removidas a coroa independente e a recomposição por camadas de fotos antigas. Hambúrguer e coroa são uma fotografia única; laterais e piso usam essa mesma fonte. Desktop mantém frame1672/941, foto grande centralizada e hero100dvh. Título nativo em uma linha termina em7,5% do quadro, antes da coroa emy86/941. Mobile mantém grid com palco flexível; viewBox480 0 710 860 inclui a coroa inteira e fade SVG preso às coordenadas da foto, sem corte horizontal no letterbox. Vapor fino preservado com máscara que protege comida e coroa. Fonte única pré-carregada. Oito formatos inspecionados por DOM (1350×596,1920×1080,1024×768,667×375,320×400,320×568,390×844,760×900), sem overflow ou sobreposição do título. Screenshots PC/mobile inspecionados; detalhes King Duplo e CTA até #cardapio funcionam. Admin carregado sem alterações de dados; GET catálogo e admin200, console limpo. Revisão React: hooks estáveis, H1 acessível único, controles preservados e sem novo efeito ou acesso ao servidor pelo componente. Gate completo aprovado: tipos, camadas,27 testes e build (work/hero-integrated-crown-gate.log). Prévia5190 PID21232 atualizada, dev5191 encerrado e ZIP renovado.

## Sem KING no fundo —03/12/2026

03/12/2026 — Usuário pediu retirar KING. Removidos contorno desktop, texto mobile e filtros/máscaras exclusivos dessa palavra de KingReferenceArt. Foto única com coroa, título, escala, centralização, piso, vapor, nome do produto e controles preservados. Produção inspecionada em1350×596 e390×844: zero .ka-king-outline, foto integrada presente, sem overflow ou erros no console. Gate completo aprovado: tipos, camadas,27 testes e build (work/hero-remove-king-gate.log). Prévia5190 PID23160 atualizada e pacote fonte renovado. Sem commit ou push.

Este pedido substitui as instruções anteriores de restaurar o KING. Não reintroduzir o contorno sem novo pedido. Marca, nome King Duplo e textos dos botões permanecem.

## Vapor contínuo e primeiro plano —03/12/2026

03/12/2026 — Usuário rejeitou vapor craquelado após proteção geométrica da coroa. Removida toda máscara geométrica/dilatação do vídeo. Composição atual: foto original inteira, vídeo contínuo, primeiro plano da MESMA foto definido apenas por alfa fotográfico. Novo asset burger-crown-foreground-matte-v1.png/WebP,1672×941, image_gen built-in, usado SOMENTE como alfa; nenhum RGB gerado substitui o lanche. Prompt e implementação em docs/VAPOR-CONTINUOUS-FOREGROUND.md. Vídeo sem mask-image no contêiner; z1 atrás do primeiro plano z2, em contexto isolado. Base/primeiro plano compartilham viewBox e fade mobile. Inspeção do alfa confirmou opacidade255 em nove pontos da coroa/lanche,0 no fundo e0 entre pontas (work/continuous-vapor-matte-check.json). PC1350×596 e mobile390×844 inspecionados em momentos distintos do vídeo; readyState4, tempo avançando, pausa/retomada funcionando, retângulos da base/primeiro plano idênticos, sem overflow/erros. Título, escala, fotografia e ausência de KING preservados. Revisão React sem novo efeito ou listeners; recursos decorativos e preload explícito. Gate completo aprovado: tipos, camadas,27 testes e build (work/hero-continuous-vapor-gate.log). Prévia5190 PID16336 e aba principal atualizadas; dev5191 encerrado e ZIP renovado. Resultado estético aguarda revisão do usuário. Sem commit ou push.

Não restaurar polígonos, dilatação ou exclusão geométrica sobre o vídeo. Usar somente o alfa do asset fotográfico para o primeiro plano, mantendo RGB da foto aprovada. Não renderizar o RGB da geração nova ou alterar o enquadramento.

## Frase da marca —03/12/2026

03/12/2026 — Removidos da hero os textos Duas carnes/Muito cheddar/Zero timidez e o controle King Duplo/preço. Substituídos pela frase "Na King, sua fome ganha coroa." no PC e no celular, com destaque dourado em "ganha coroa.". KingHeroMain não recebe mais produto/onDetails; retirado cálculo heroProduct do pai. Catálogo, preços e detalhes dos cartões do cardápio preservados. Foto com coroa, vapor contínuo, título, CTA e escala da hero mantidos. Inspeção1350×596,390×844 e320×568: frase correta, zero controles de produto/preço na hero, sem texto antigo/32,90 ou overflow, CTA dentro da tela; screenshots PC/mobile inspecionados. CTA abriu #cardapio e console sem erros. Revisão React: removidas props/imports sem uso, H1 e links acessíveis preservados. Gate aprovado: tipos, camadas,27 testes e build (work/hero-brand-tagline-gate.log). Prévia5190 PID10960 e aba principal atualizadas, dev5191 encerrado e ZIP renovado. Sem commit ou push.

Frase vigente: **Na King, sua fome ganha coroa.** Não reintroduzir descrição do King Duplo ou seu nome/preço na hero. O produto continua no cardápio.

## Frases ampliadas —03/12/2026

03/12/2026 — Usuário rejeitou título na altura da navbar e frases pequenas. Redesenhada hierarquia sem alterar frame/foto da hero. Desktop: O REI/CHEGOU em duas linhas à esquerda (left4%,top28%,width28,3%,height26%,font6,5cqw/.95), abaixo do header; frase à direita (left76%,top35%,width21,5%), branco2,8cqw e ganha/coroa dourado4,2cqw. Em1350×596, título68,834px contra34,947px anterior; destaque44,477px contra20,12px. Frame1058,984×595,984 e foto central grande preservados. Mobile: título grande em duas linhas, frase em duas linhas com fonte ampliada, ajuste compacto por altura e palco flexível. Seis formatos1350×596,1920×1080,1024×768,667×375,390×844,320×568 verificados: título abaixo da navegação, texto dentro de sua área, frase e CTA dentro da tela, sem overflow. Screenshots PC/mobile inspecionados, sem erros no console. Foto/coroa, vapor contínuo, ausência de KING e de nome/preço do produto preservados. Gate completo aprovado: tipos, camadas,27 testes e build (work/hero-large-phrases-gate.log). Prévia5190 PID32720 atualizada, dev5191 encerrado e ZIP renovado. Sem commit/push.

O pedido atual substitui a antiga regra de título em uma linha no topo. Manter foto central, layout100dvh e composição lateral das frases no PC.
