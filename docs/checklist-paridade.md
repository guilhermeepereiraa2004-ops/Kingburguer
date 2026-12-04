# Checklist de aceitação — King Burger

Fonte: docs/acceptance.json. Gerado por node scripts/report-acceptance.mjs.

Total: 8 | Verificados: 8

| ID | Critério | Estado | Evidência |
|---|---|---|---|
| KB01 | Marca, paleta e Poppins | verificado | Instagram público, logo local, inspeção e computed fontFamily Poppins |
| KB02 | Fotos geradas e produtos cadastrados | verificado | 4 PNG locais, data/king-menu.json e teste de catálogo |
| KB03 | Busca, filtros, detalhes e sacola | verificado | UI de detalhes/sacola e testes de seleção |
| KB04 | Pedido com pagamento e troco no admin | verificado | Pedido UI KB-0001: 3590 total, 1410 troco; painel recebeu |
| KB05 | Admin direto e funções herdadas | verificado | Admin sem login; formulário editado e salvo; API preço/pausa no catálogo; testes de gestão/estoque/clientes/caixa |
| KB06 | Responsividade e animações leves | verificado | Desktop 1440x900 hero completa; vitrine 390 e 320px e formulário admin 390px; sem overflow; animações CSS e reduced-motion |
| KB07 | Persistência própria e validações | verificado | .king-local separado; testes de concorrência, estoque e idempotência |
| KB08 | Gate e build | verificado | Gate inicial: TypeScript, camadas, 27 testes e Next build aprovados |
