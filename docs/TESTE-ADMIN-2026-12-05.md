# Verificação do admin — 05/12/2026

Solicitação: testar todas as áreas administrativas para confirmar o funcionamento. Versão avaliada: main730a4e3, Next16.5.0, a mesma publicada em https://kingburguer-ebon.vercel.app.

Resultado: não foram encontradas falhas funcionais nos fluxos abaixo. Isso descreve a cobertura executada; não equivale a garantir todos os aparelhos, provedores de push ou condições de rede possíveis.

## Ambiente e preservação

Operações de escrita realizadas somente em http://127.0.0.1:5192, com login obrigatório e Neon king_burguer_test exclusivo da King. Snapshot privado anterior guardado e restaurado ao final; sete pedidos e um produto fictícios usados durante a verificação. Produção foi acessada para autenticação e leitura, sem alterações administrativas comerciais. Hashes do documento de produção, arquivo operacional local e seis componentes/assets da hero permaneceram iguais. Nenhum usuário foi criado pelo teste negativo de cadastro público. Servidor QA encerrado; prévias anteriores preservadas.

## Cobertura

| Área | O que foi verificado | Resultado |
|---|---|---|
| Acesso | Login válido, senha incorreta, APIs sem sessão, origem externa, logout e outra aba pedindo reautenticação | Aprovado |
| Visão geral | Abrir/fechar loja, bloqueio de novos pedidos, faturamento/saldo, meses futuros sem valores inventados e indicadores calculados | Aprovado |
| Pedidos | Chegada automática, aviso de pedido novo, reconhecimento, busca, detalhes/endereço/observação/troco, etapas pelos botões, arraste real com ponteiro, avanço no celular, cancelar e listar cancelados | Aprovado |
| Acompanhamento | Link do pedido, cópia, atualização automática recebido/preparo/entrega/concluído, finalização e projeção sem dados pessoais | Aprovado |
| Cardápio | Cadastro pela UI, edição de foto/preço, categoria, marca/sabor/tamanho, preço a consultar, pausa/liberação, estrela e filtros | Aprovado |
| Estoque | Saldo inicial, ajuste com motivo, grupos/busca, movimentos, reserva ao pedir, devolução única no cancelamento e duas compras concorrentes disputando uma unidade | Aprovado |
| Financeiro | Venda concluída, entradas/saídas manuais, lançamento pela UI, período, valor zero/data futura inválidos e reenvio sem duplicar caixa | Aprovado |
| Clientes | Busca, agrupamento por telefone, total somente de compras concluídas e histórico com todas as situações | Aprovado, com comportamento observado abaixo |
| Preços e entrega | Edição pela UI, novos valores na vitrine/sacola, taxa desatualizada rejeitada e preço histórico do pedido preservado | Aprovado |
| Notificações | Controles ativar/testar/desativar sineta, lista de aparelhos, chave pública sem segredo, manifest/worker, alvos inválidos e teste sem inscrição rejeitados | Aprovado no escopo descrito abaixo |
| Celular | Todas as abas em390px, menu Mais, Escape/foco, formulário em320px, tabelas e navegação sem overflow da página | Aprovado |
| Compra completa | Produto e acompanhamento sugerido, quantidades, validação de dados, Pix, revisão, envio, chegada ao painel e redirecionamento automático | Aprovado |

## Evidências objetivas

- **45 testes automatizados passaram, zero falhas.** Incluem validações, transações, reenvios incertos, estoque, histórico, projeção de acompanhamento, configuração de autenticação e notificações com remetente simulado.
- **86 verificações de API em QA passaram.** Login/cookies, permissões, validação, catálogo, loja fechada, produtos pausados, consulta de preço, taxa, troco, idempotência, concorrência, caixa, clientes e endpoints de notificações.
- Neon após UI:77 produtos durante o teste,7 pedidos fictícios, saldo do acompanhamento4,3 lançamentos manuais. Entradas R$107,80, saídas R$17,50 e saldo R$90,30 conferidos contra o painel.
- Compra mobile: Kids R$21,50 + acompanhamento R$12,00 + entrega R$4,50 = **R$38,00**, gravada e acompanhada automaticamente. Valores alterados somente no QA.
- Produção: login e leituras administrativas200; logout invalida sessão e retorna401; GET não suportado em settings retorna405; cadastro público retorna EMAIL_PASSWORD_SIGN_UP_DISABLED, sem usuário criado.
- Console dos fluxos válidos sem erros/avisos. Log do servidor registrou somente o aviso esperado de senha incorreta durante o teste negativo.
- Restauração do QA e preservação de produção/local/hero confirmadas. Nenhuma escrita comercial em produção e nenhum envio real de push.

## Observações e limites

1. **Clientes aparecem na lista somente após uma compra concluída.** Dentro do histórico desses clientes também aparecem pedidos recebidos, em preparo, em entrega e cancelados. Um cliente que ainda não concluiu nenhuma compra continua visível nos pedidos, mas não tem perfil nessa lista. Esse é o comportamento atual, preservado nesta verificação.
2. **Push real não foi validado em aparelho.** Não foi concedida permissão do navegador, cadastrada inscrição real nem enviado aviso externo. CRUD de aparelhos, falhas/expiração/retry e worker têm cobertura automatizada com remetente simulado. A entrega via fila Vercel/provedor com o painel fechado permanece dependente de ativação e teste em aparelho autorizado. Os controles da sineta foram acionados, sem confirmação auditiva externa.
3. Telas conferidas no navegador disponível, PC1280px e celular390/320px. Não foi executada uma matriz física de iPhone/Android/Safari/Chrome/Firefox nem teste de carga sustentada. Concorrência transacional foi exercitada com requisições simultâneas.

## Artefatos locais

No workspace da conversa: work/admin-full-2026-12-05/{tests.log,api-results.json,ui-results.json,final-check.json,preservation-check.json}. Segredos, sessões e snapshots privados não fazem parte deste relatório nem do Git/ZIP.

Prints em outputs/admin-testes/: admin-pc.jpg, admin-mobile.jpg, formulario-320.jpg, checkout-mobile.jpg e acompanhamento-concluido.jpg. Todas as informações visíveis são sintéticas de QA.
