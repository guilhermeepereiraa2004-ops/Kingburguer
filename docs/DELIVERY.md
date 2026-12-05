# Itens disponíveis no delivery

Atualizado em05/12/2026 por solicitação do usuário.

O delivery oferece55 itens:16 hambúrgueres,12 petiscos e27 bebidas. Os20 produtos da categoria Drinks e o item de código `taca-vinho` não aparecem na vitrine nem podem entrar em novos pedidos.

Os76 cadastros permanecem no admin, com os21 itens retirados identificados como “Exclusivo do salão”. Não foram alterados ingredientes, preços, fotos, estoque ou pedidos existentes. As doses já estavam fora do cadastro vigente.

A regra está em `domain/king-delivery.ts` e é aplicada à semente da página, às atualizações do catálogo, ao limite da sacola e à validação transacional do pedido. A API rejeita tentativas diretas e carrinhos antigos com HTTP409, antes de alterar estoque ou criar pedidos. Retentativas idempotentes de pedidos já existentes preservam o comprovante e o histórico original.

## Validação local

- Gate:48 testes, TypeScript, camadas e build Next aprovados.
- Teste isolado rejeitou todos os21 itens e carrinho misto sem alterar qualquer campo do estado; hambúrguer, petisco e bebida permitida continuaram compráveis.
- HTTP: catálogo55 com contagens16/12/27;21 tentativas negativas rejeitadas409, sem dados pessoais ou pedidos criados.
- Interface: PC e celular390px com55 itens e sem categoria Drinks; admin76 registros com21 etiquetas de salão. Sem overflow no celular ou erros no console.
-19 hashes dos assets/componentes da hero e estado local permaneceram iguais.

A aplicação não requer migração de dados para esta mudança. Evidências locais em `work/delivery-only`; prints em `outputs/delivery` do workspace.
