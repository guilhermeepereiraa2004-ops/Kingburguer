# Fita inclinada

Em 03/12/2026 o usuário escolheu a opção 3 das prévias em `outputs/faixas-ideias`.

A faixa entre a hero e o cardápio usa HTML/Poppins, fundo escuro, bordas douradas finas, texto creme, coroa vetorial e a frase vazada “SABOR QUE REINA”. Inclinação de −1,5 grau, com recorte restrito ao próprio contêiner para evitar overflow horizontal. A hero mantém sua dimensão, fotografia e composição.

Implementação em `app/king-flavor-ribbon.css` e `components/king-storefront.tsx`. Desktop: contêiner de 132px, fita de 98px. Mobile até 760px: contêiner de 98px, fita de 74px; apenas “BURGER DE RESPEITO” e coroa, preservando legibilidade em 320px. Elemento decorativo sem interação ou movimento automático.

Inspeção visual em 1350×650, 390×844 e 320×568, com texto/coroa dentro da fita e sem overflow horizontal. Nenhum asset raster novo foi necessário.
