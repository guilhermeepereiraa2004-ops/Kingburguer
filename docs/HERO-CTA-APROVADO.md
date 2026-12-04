# CTA da hero — opção 1

Escolhido pelo usuário em 04/12/2026 entre as três prévias de `outputs/cta-ideias`.

Botão amarelo arredondado, texto “Quero meu King” à esquerda e seta em círculo escuro à direita. Abaixo, “Explorar cardápio” com seta fina para baixo, sem sublinhado. Ambos continuam links reais para `#cardapio`.

Desktop mantém a posição aprovada (top84,2% do mesmo frame da foto), com grupo centralizado. Dimensões e fontes escalam com a largura do frame: fonte1,8cqw, círculo3,4cqw, espaçamento inferior0,8cqw. Foto, título, vapor e demais elementos da hero preservados.

Mobile mantém o botão na linha já reservada do grid: círculo40px, ou36px em telas até620px de altura, com padding5px e rótulo legível. Hover inclina suavemente a seta; `prefers-reduced-motion` desativa a transformação.

Implementado em `components/king-hero-main.tsx` e `app/king-exact-hero.css`. Ícones decorativos ocultos dos leitores de tela. Sem dependências novas ou alterações nas regras de negócio.

Validação:1350×760,390×844 e320×568 com screenshots inspecionados;667×375 por DOM. CTA/link dentro da viewport, sem corte/overflow. Ambos links abriram #cardapio; console sem erros. Gate completo aprovado com27 testes, tipos, camadas e build.
