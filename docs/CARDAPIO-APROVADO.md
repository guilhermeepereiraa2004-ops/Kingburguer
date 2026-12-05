# Cardápio aprovado — opção2 sem destaque

04/12/2026 — O usuário escolheu a direção clara da opção2 e pediu retirar o produto em destaque, deixando todos os lanches em tamanho bom e visível.

- Quatro cards iguais, sem card principal, selo promocional ou prioridade de produto.
- PC: grade de duas colunas, fotografia48%/texto52%, altura mínima320px (360px em telas a partir de1800px). Tablet601–1000px: duas colunas com fotografia acima do texto. Celular até600px: uma coluna com fotos grandes.
- Fotos completas com object-fit contain, sem máscara, filtros ou transparência. Nenhuma fotografia regenerada. Hover suave de2px apenas com mouse e sem preferência por movimento reduzido.
- Fundo creme, Poppins, nomes/ingredientes maiores, preço e botão amarelo arredondado. Título Pode vir com fome., conforme a prévia2.
- Mesmos produtos, receitas, valores, disponibilidade e ações; catálogo demonstrativo continua identificado. Sem destaque, sem mudança na hero ou admin.

Estilos isolados em app/king-menu-balanced.css. Alterações de componentes limitadas à classe/import/título do cardápio e atributo sizes das fotos. Nenhum novo estado, efeito ou dependência.

Validação: npm run gate aprovado (TypeScript, camadas,27 testes e build). Log no workspace: work/menu-balanced-gate.log. Screenshot1350×900 e390×844 inspecionados; tablet768×1024 também inspecionado. DOM em320×568 e1920×1080 sem overflow, cards iguais por formato e fotos carregadas com contain. Fotos390px com opacity1, mask none e filter none. Busca King Classico encontra King Clássico, filtro Batatas mostra Batata King; detalhes King Duplo abrem. King Bacon adicionado à sacola com subtotal27,90 e total30,90; removido após QA. Nenhum pedido enviado. Admin abre, zero pedidos; console da loja e do painel sem erros/avisos.

Evidência: work/menu-balanced-browser-check.json e outputs/cardapio-ideias/cardapio-igual-aplicado-pc.jpg / cardapio-igual-aplicado-mobile.jpg, fora da pasta do projeto. Prévia otimizada5190 atualizada, PID18656. Sem commit/push ou deploy.
