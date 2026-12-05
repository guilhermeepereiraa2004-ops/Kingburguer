# Admin King — paridade funcional com Point

Referência auditada em 04/12/2026: código local de `Point do Hamburguer/point-delivery/app/admin`. O projeto original é somente leitura; nenhum banco, cliente, segredo ou configuração é compartilhado.

## Escopo

- Preservar pedidos por etapas e arraste, reserva/cancelamento transacional, sineta, preços, entrega e caixa idempotente já existentes.
- Trazer navegação agrupada com atalhos mobile e menu Mais.
- Relatórios: faturamento/saldo, histórico e meses seguintes sem projeções; dias e clientes empatados.
- Cadastro de acompanhamentos/bebidas, descrição, sabor, tamanho, estoque inicial opcional, estrela de sugestão na sacola, filtros e ajuste direto de estoque.
- Histórico do cliente com todas as situações; totais somente de vendas concluídas.
- Notificações Web Push: ativar/testar/desativar, renomear/remover aparelhos, worker e instalação independentes. Permissão apenas por ação do usuário.

## Adaptações aprovadas

- King vende receitas prontas a preço fixo. Não copiar montador nem cobrança por quantidade de ingredientes do Point.
- Admin local sem login, conforme pedido do usuário. Não copiar contas, senhas, autenticação ou infraestrutura do Point.
- Estoque atual sem controle permanece assim até ajuste explícito. Nenhum produto ou saldo fictício será introduzido.
- Estrela indica acompanhamento sugerido na sacola, sem criar um produto maior no cardápio.
- Push exige servidor local ligado, navegador compatível e permissão do aparelho; iOS exige instalação. Chaves e inscrições próprias ficam em `.king-local`, fora do Git e ZIP.

## Validação

Implementação concluída e validada em 04/12/2026.

| Área | Resultado |
|---|---|
| Pedidos | Etapas e arraste preservados; avanço pelo botão mobile conferido. Cancelamento/restauração e idempotência cobertos pelos testes. |
| Navegação | Grupos desktop e atalhos mobile com menu Mais. Escape fecha e devolve foco ao botão de origem. |
| Relatórios | Faturamento/saldo, sete meses de histórico, mês atual e cinco próximos sem projeção; empates e calendário da Bahia. |
| Produtos | Tipo, marca/nome, sabor, tamanho, foto opcional, saldo inicial explícito, edição, pausa, estrela e atalho de estoque. Receitas prontas mantidas. |
| Estoque | Grupos lanches/acompanhamentos/baixo saldo, busca, ajustes com motivo e movimentos. Estoque anterior preservado durante edição. |
| Clientes | Busca por nome/telefone; perfil e faturamento de compras concluídas; histórico com todos os estados. |
| Financeiro | Períodos, separação vendas/entradas manuais, entradas/saídas/saldo e envio incerto/idempotência preservados. |
| Preços | Preço individual e entrega existentes preservados; não importa tabela por ingredientes. |
| Notificações | Sineta preservada. Ativar/testar/desativar Web Push, renomear/remover aparelhos, limite 20, worker/manifest/ícones próprios. |

- Gate: TypeScript, camadas, **35 testes aprovados** e build webpack, sem avisos. `work/admin-parity-gate.log` no workspace.
- API: **12 verificações aprovadas**, incluindo origem cruzada, JSON inválido, corpo excessivo, aparelhos inválidos e configuração pública sem segredo. `work/admin-parity-api-check.json`.
- QA ponta a ponta em **5191**, com `KING_DATA_DIR` dedicado: cadastro de suco, ajuste de saldo, entrada manual de caixa, histórico concluído/cancelado, pedido mobile com acompanhamento, desconto de saldo e chegada ao painel. Os dados de teste nunca foram inseridos na loja5190.
- SHA-256 de `.king-local/orders.json` conferido antes/depois: arquivo principal intacto, quatro produtos e zero pedidos originais.
- Navegador: desktop1350, celular390, tablet768 e DOM320; fotos carregadas, Poppins, sem overflow horizontal da página. Console limpo; diálogo fecha com Escape e restaura foco. Prints em `outputs/admin-point/` no workspace.
- Web Push: geração de chaves/configuração e UI de ativação conferidas no servidor real. CRUD, expiração, restrição de provedores, fila e retry sem reenvio aos aparelhos já atendidos testados com remetente injetado. Worker testado com simulação de eventos. **Não foi solicitado acesso às notificações do navegador nem enviada notificação real a um aparelho**; a entrega física permanece dependente da ativação pelo usuário e do provedor.
- Chaves/inscrições da King ficam em `.king-local/notifications.json`; arquivo excluído de Git/ZIP. Eventos de novos pedidos são gravados atomicamente com o pedido; um despachante local retoma falhas a cada30s e após novas requisições. Servidor desligado não envia; ao voltar, a fila pendente de até24h é retomada na primeira abertura de admin/pedido. Nenhum serviço/receipt/endpoint de projeto Point é chamado.
- Prévia final: `http://127.0.0.1:5190/admin`, sem login. Nenhum commit, push ou deploy nesta entrega.
