# Cardápio real — agosto de 2026

Fonte fornecida pelo usuário em04/12/2026: `cardapio king burguer - AGOSTO 2026.pdf`, duas páginas renderizadas e conferidas visualmente. A extração de texto traz conteúdo sobreposto da página2 na página1, por isso a transcrição foi feita pela leitura visual. SHA-256 e transcrição estruturada em `data/king-menu-source.json`.

## Escopo autorizado

-16 hambúrgueres e12 petiscos, com nomes, receitas e preços do PDF.
- Todas as bebidas, por confirmação expressa do usuário. Sabores apresentados como produtos separados de mesmo preço:20 drinks e28 bebidas após a retirada de todas as doses, incluindo whisky.
-76 produtos preservados no cadastro administrativo.20 têm preço “A consultar”; não recebem valor inventado e ficam fora do pedido até um preço ser definido no admin.
- A foto, o hambúrguer, a coroa, os componentes, o tamanho e a animação da hero permanecem preservados. Hashes anteriores em `work/real-menu-pdf/hero-baseline.json` no workspace.

## Disponibilidade no delivery — atualização de05/12/2026

Por pedido do usuário, os20 drinks e a Taça de Vinho ficam fora da vitrine e não podem entrar em novos pedidos, inclusive por carrinho antigo ou envio direto à API. O delivery apresenta55 itens:16 hambúrgueres,12 petiscos e27 outras bebidas.

O admin preserva os76 cadastros, identificando esses21 itens como “Exclusivo do salão”. Estoque, preços, fotos e histórico não são apagados. A política compartilhada está em `domain/king-delivery.ts`; não é necessária migração de dados.

## Fotos

Geração integrada `image_gen`, uma chamada e um arquivo por produto, sem CLI/API externa, sem ElevenLabs. PNGs nativos individuais `public/king-burguer/produtos/{id}-real-v1.png`; os arquivos anteriores não são sobrescritos. Prompts completos em `docs/CARDAPIO-REAL-PROMPTS.json`.

Estilo: fotografia de produto em fundo escuro, iluminação quente com preenchimento frontal, comida inteira, textura natural e sem fumaça, coroa, texto publicitário ou enfeites extras. Recipientes/embalagens são ilustrativos. Não são fotografias de produtos servidos pela loja.

Cada receita discrimina explicitamente os ingredientes e proíbe extras. Contagens do PDF são respeitadas nos prompts e na revisão: dois blends em Gonzalo/Super King, três no Turbulência, duas fatias de queijo no Turbulência, dois anéis no Da Casa e quatro no Super King. Kids inclui a porção de100g de batata; não recebe salada ou molhos extras. Cacau é representado como suco de polpa, não chocolate.

## Normalizações e limites da fonte

- “Cream chesse/creme cheese” normalizado para cream cheese; “clip seco” da Margarita interpretado como triple sec.
- Salada representada por alface e tomate, sem outros adicionais.
- Molho King/da casa não tem receita no PDF. A foto representa um molho claro sem atribuir uma composição ao cadastro. Frango com Molho mantém descrição genérica, sem inventar receita do molho.
- Queijo sem variedade no PDF permanece “queijo” no cadastro. Pão sem tipo especificado é representado liso e dourado; não se acrescenta gergelim à receita.
- Coquetéis e caipiroskas têm seus sabores separados. Nos coquetéis, a base alcoólica/láctea não foi inventada no texto comercial quando a fonte não a informa.
- Latas, H2OH!, Schweppes e bebidas sem volume/sabor explicitado não recebem volume ou sabor inventado no cadastro; o desenho de embalagem gerado é ilustrativo.
- Adicionais e geleias são complementos, não pratos avulsos: não foram transformados em produtos independentes nem acrescentados às receitas padrão.

## Operação

Importação de manutenção local pelo registro `createKingStore.importCatalog`, com conferência do catálogo anterior, transação e backup privado. Apenas os quatro produtos demonstrativos conhecidos são substituídos. Itens manuais, pedidos, snapshots históricos, caixa, entrega e movimentos são preservados. Se existir pedido em andamento de um produto a substituir, a importação é recusada. Reimportações não redefinem saldo, disponibilidade ou limites manuais.

## Validação

Concluída.81 PNGs nativos1254×1254, seis pranchas revisadas visualmente. Todos os produtos/receitas/preços da fonte comparados com o runtime principal.20 consultas sem preço zero exibido e sem compra gratuita;409 na tentativa de pedido. Gate39 testes, TypeScript, camadas e build aprovados. Teste de preço positivo cobre a liberação da compra e retirada do aviso antigo na descrição.

PC1350×900, celular390×844 e QA320×568 sem overflow. Detalhes Turbulência, consulta Coca-Cola, filtros/busca e admin inspecionados; console limpo. Pedido Kids+Água R$26,00 e edição de preço somente no ambiente isolado. Principal sem pedidos, demais dados intactos. Seis hashes da hero idênticos antes/depois; caminho da foto confirmado no DOM.

Provas no workspace: work/real-menu-pdf/{gate.log,import-result.json,runtime-check.json,browser-check.json,final-browser-check.json,hero-baseline.json}. Prints em outputs/cardapio-real/. Pacote outputs/fotos-cardapio-real.zip contém76 PNGs ativos, galeria, catálogo e prompts; arquivo verificado. Prévia principal5190 PID24900; QA encerrado. Sem commit/push/deploy.

Revisão React: cálculos de disponibilidade/consulta derivados dos produtos; sem efeitos/listeners novos. Modal mantém foco/Escape e controles acessíveis, consulta não expõe quantidade/compra; formulário admin valida flag e preço no servidor. Nenhuma nova dependência.


## Retirada de doses —04/12/2026

Por pedido do usuário, removidos do cadastro, catálogo padrão e filtros: Whisky10 Anos, Dose de Tequila, Dose de Campari, Dose de Domecq e Dose de Cachaça. Categoria Doses retirada do formulário administrativo. Catálogo atual:76 itens (16 hambúrgueres,12 petiscos,20 drinks e28 bebidas). Transcrição original do PDF e prompts permanecem como histórico; exclusões registradas em data/king-menu-source.json. Imagens antigas preservadas como arquivos, sem exibição no cardápio. Hero e demais produtos/dados preservados; backup privado antes da remoção.

Validação da retirada: gate39 testes/build aprovado, API/cadastro76 itens, UI com filtros16/12/20/28 e sem doses/whisky, console limpo e screenshot conferido. Hero com seis hashes idênticos. Prévia5190 PID18940.
