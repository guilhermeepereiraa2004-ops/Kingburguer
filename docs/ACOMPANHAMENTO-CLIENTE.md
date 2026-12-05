# Acompanhamento do cliente

Pedido confirmado → link exclusivo `/pedido/[token]` → página com resumo e situação atual → mudanças feitas pelo admin aparecem automaticamente.

Cada pedido novo recebe32 bytes aleatórios, codificados em64 caracteres hexadecimais, persistidos na mesma transação da compra. Tentativas idempotentes retornam o mesmo link; pedidos antigos recebem um link uma única vez ao confirmar novamente o envio, sem duplicar pedido/estoque/fila.

O checkout abre a página somente depois da resposta confirmada e mantém um link manual no recibo como alternativa. Nenhum dado do formulário é gravado no navegador. O admin também oferece o link nos detalhes do pedido.

A API GET `/api/king/tracking/[token]` retorna somente número, situação, datas, itens e totais do pedido encontrado. Não retorna nome, telefone, endereço, referência, observações, forma de pagamento, IDs internos ou outros pedidos. Token ausente, inválido, número KB ou token desconhecido retornam404. Respostas sem cache; página sem indexação e com referrer no-referrer. A política local/origem existente é preservada; não há nova autenticação/admin público.

A página consulta a API a cada3 segundos após a resposta anterior, sem sobreposição. Requisição tem limite10 segundos; falhas preservam o último status e repetem automaticamente. Ao ocultar a aba, pausa e aborta; ao retornar ou reconectar, consulta novamente. Concluído/cancelado interrompem a consulta. Timers/listeners são removidos ao sair. Etapa atual e erros são anunciados de forma acessível; movimento respeita reduced-motion.

Sem estimativa de entrega inventada ou confirmação de pagamento pelo mero avanço do pedido. A configuração atual é local; publicação e autenticação permanecem uma etapa separada do projeto.

## Validação

Concluído:43 testes, TypeScript, camadas e build aprovados. Quatro testes novos cobrem token persistido/único, concorrência/reenvio, privacidade da projeção, todas as etapas/cancelamento, preços históricos, legado sem duplicar estoque/fila e classificação/restrição de origem.

QA isolado5191: checkout UI Kids R$23,00 abriu acompanhamento automaticamente. Admin avançou Recebido → Em preparo → Saiu para entrega → Concluído; páginas PC/mobile atualizaram sem reload. Copiar link confirmado pela área de transferência, nova aba/reload mantiveram pedido. Cancelamento e link inválido conferidos. Layout1280×720,390×844 e320×568 sem overflow; screenshots completos em outputs/acompanhamento/cliente-pc.jpg e cliente-mobile.jpg. Console sem erros/avisos no fluxo válido. Falhas de rede e retorno de aba foram tratados no código; não foi simulada uma desconexão real na UI.

API: campos públicos exatos, mesmo token em reenvio, no-store/no-referrer/noindex, link desconhecido404, origem externa403, mutação405 e cancelamento. Evidências no workspace: work/tracking-{gate.log,browser-check.json,api-check.json,migration-check.json}.

Principal tinha1 pedido antes do trabalho. Hash íntegro durante QA, nenhum pedido de teste criado na loja. Após os testes, migração local com servidor parado adicionou somente trackingToken ao pedido legado, com backup privado e comparação profunda de todos os demais campos. API principal confirmou status sincronizado.76 produtos e seis hashes da hero preservados. QA encerrado, prévia5190 PID8424. Sem commit/push/deploy.

Revisão React: componente único de acompanhamento, estado mínimo e atualizações somente ao mudar updatedAt/status; polling sem waterfall/sobreposição, listeners únicos por página e cleanup/abort. Link/rota validados, nenhuma persistência de formulário no navegador, timeline acessível e movimento reduzido respeitado. Sem novas dependências.
