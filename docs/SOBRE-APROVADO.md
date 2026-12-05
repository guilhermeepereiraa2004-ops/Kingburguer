# A King — opção2 aprovada

04/12/2026 — Usuário escolheu a opção2, Três cenas de sabor, para substituir a apresentação anterior da marca.

Composição: logo transparente centralizada, introdução e origem nas laterais; título Tem encontro que já começa com sabor.; três fotografias em sequência com os rótulos CAPRICHO, SABOR e ENCONTRO e legendas da prévia. Endereço e link do Instagram no fechamento. Fonte Poppins, fundo escuro, textos creme/dourados.

Implementação em components/king-about.tsx e app/king-about.css, integrada pelo KingStorefront. Componente de apresentação sem estado, efeitos ou chamadas de dados. Fotos -juicy-v2 existentes em Next Image com qualidade90; sem nova geração de mídia. H2 com identificação acessível, imagens com alt, ícones/números decorativos e link externo com noopener/noreferrer. Textos nativos selecionáveis. Âncoras sobre e contato preservadas.

PC: três cenas com desníveis de23/46px; celular até760px: cenas empilhadas com fotos inteiras. Faixa761–1100px: enquadramento contain para evitar recorte lateral excessivo; telas a partir de1440px têm quadros390px. Hover de borda e entrada vertical de16px por CSS view timeline, sem JavaScript; prefere-reduzir-movimento desativa a animação. Navegadores sem view timeline mostram composição estática.

Hero, cardápio, receitas/preços, cadastro/admin e dados operacionais preservados. Esta seção usa fotografias de apresentação da marca, sem duplicar ações de venda.

## Validação

Gate completo aprovado: tipos, camadas,27 testes e build (work/about-triptych-gate.log). PC1350×900, celular390×844, tablet768×1024 e tela1920×1080 inspecionados; DOM320×568 confirma título dentro da largura e sem overflow horizontal. Fotos carregadas com q90; três cenas no PC/tablet, uma coluna no celular, texto selecionável. Um único H1, uma âncora sobre e uma contato, seção antiga removida. Navegação A King/Contato e destino Instagram conferidos. Browser de teste anuncia movimento reduzido, animation none confirmado; a entrada CSS em modo sem redução não foi inspecionada nesse ambiente. Console da loja/admin sem erros/avisos, painel aberto e zero pedidos. Nenhuma operação administrativa ou alteração de dados nesta tarefa. Prints outputs/sobre-ideias/tres-cenas-aplicada-pc.jpg e -mobile.jpg; DOM em work/about-triptych-browser-check.json. Prévia otimizada5190 PID25704 atualizada; pacote fonte renovado. Sem commit/push ou deploy. Revisão React: componente estático, constantes fora da renderização, sem novo estado/efeito/listener/dependência. Imagens responsivas, cabeçalho H2 e alternativas acessíveis.
