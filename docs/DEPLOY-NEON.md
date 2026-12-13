# Deploy e Neon —05/12/2026

## Conta e recursos

Proprietário confirmado pelo usuário e pela autenticação: guilhermee.p2004@gmail.com. Vercel team guilhermeep2004-9036s-projects (team_Nc0ZGY5LzE0lSUncNH5rw4Wx), projeto kingburguer (prj_c6SLFZmNx316eFCxA1wRz6TgXc3A). Domínio atribuído: https://kingburguer-ebon.vercel.app. Repositório previamente indicado pelo usuário: guilhermeepereiraa2004-ops/Kingburguer.

Neon criado pela integração nativa do mesmo time: recurso neon-orange-engine (store_BAqB85g50cHAUssj), projeto hidden-wildflower-32054710, plano Free. Bancos exclusivos king_burguer (produção) e king_burguer_test (QA/Preview); região da função iad1 perto do banco us-east-1. Nenhum recurso Brasil/Point é usado. O usuário escolheu iniciar online sem o pedido antigo; somente os76 produtos públicos foram importados. Dados de clientes locais permanecem no computador.

## Persistência e acesso

Registro de regras createKingStore preservado. Estado operacional completo em documento JSONB, sem perder flags de consulta, campos de acompanhamentos, snapshots, trackingToken, movimentos ou eventos. Escritas serializadas por advisory lock transacional entre instâncias; leituras com snapshot consistente, rollback e checagem da identidade King. Chaves de documentos store/notifications têm locks independentes. Pool pequeno, TLS com certificado verificado, endpoint/database exatos e ciclo de conexão Vercel.

Esse formato preserva o contrato atual de leitura integral da gestão; grande volume futuro de histórico deve motivar tabelas/indexação e projeções específicas. Não redefinir o estado a cada inicialização. Importação explícita recusa destino ocupado. Schema em db/king/001-initial.sql; schema auth gerado da versão instalada1.7.12 em002-admin-auth.sql. Diretórios legados db/index.ts continuam bloqueados e não são runtime da King.

Produção/Preview: KING_STORAGE=neon, KING_DATABASE_URL exclusivo, KING_DATABASE_NAME, KING_DATABASE_EXPECTED_HOST, KING_ADMIN_EMAIL, KING_AUTH_SECRET e KING_REQUIRE_AUTH=1. Produção tem KING_APP_URL no domínio atribuído. Segredos distintos de produção/preview, privados, não públicos e fora do Git. Local mantém KING_STORAGE=local e acesso direto ao admin.

Admin online: Better Auth com usuário único do proprietário, cookies seguros, sessão12h, signup desativado, tentativas limitadas no banco e verificação de sessão real na página e em todas as APIs administrativas. Catálogo/checkout/tracking continuam públicos; hosts e origens exatas validados. Login/logout inspecionados com Neon. Credencial inicial gerada de forma segura e entregue em arquivo privado ao proprietário; não está neste documento.

Notificações: chaves/aparelhos persistidos no Neon; outbox junto da compra. Em Vercel, publicação idempotente na fila king-push, retenção24h e consumidor privado com repetição. Avisos só para dispositivos inscritos antes do evento, confirmados por aparelho; o mesmo tag substitui eventual entrega repetida. Local mantém dispatcher/intervalo. Nenhum dispositivo real foi inscrito ou notificado por teste.

## Validação antes da publicação

45 testes, TypeScript, camadas e build aprovados. Neon real em banco de QA:8 reenvios concorrentes geraram1 pedido/link; limite de estoque respeitado por compradores concorrentes; rollback, preço histórico, consulta, tracking e notificações entre instâncias validados. Teste UI com admin autenticado: compra sintética R$23,00, redirecionamento e status Em preparo visível automaticamente no celular. Login/logout, ausência de overflow e console limpo. HTTP: catálogo200, admin anônimo401, páginaadmin307 e origemexterna403. Nenhum teste criou pedidos em produção.

Evidências no workspace: work/deploy-guilhermee/{gate.log,neon-check.json,database-setup-check.json,browser-check.json}; screenshots outputs/deploy/. As fotos originais/hero foram preservadas. Publicação pelo Git para manter os originais sem redução e evitar limite100MB do upload CLI do plano Hobby.

## Publicação

Publicado e verificado em05/12/2026: https://kingburguer-ebon.vercel.app, admin em /admin. Primeiro deploy READY dpl_7pGAMkagHmUe6PAomyqGTwdyCC5P, código399d7dd; branch principal main sincronizada para os próximos deploys automáticos. Login e logout reais conferidos na origem HTTPS; painel com zero pedidos. Catálogo76 itens, busca, Poppins, imagens e vídeo da hero carregados; PC1280×720 e mobile390×844 sem overflow e console sem erros. HTTP público/protegido/origem/tracking conferidos. Evidências adicionais: remote-http-check.json, remote-browser-check.json e final-production-audit.json no diretório privado work/deploy-guilhermee. Seis hashes da hero intactos. Notificação real ainda depende da inscrição/permissão em cada aparelho; não foi enviado aviso a dispositivo real. O plano Vercel atual é Hobby; uso comercial exige avaliar plano compatível conforme https://vercel.com/docs/plans/hobby. Nenhum upgrade pago foi contratado.


## Correção de dependências na entrega

O build revelou dependências antigas. Next e eslint-config-next atualizados de16.3.4 para16.5.0; lock atualizado sem forçar migrações de major. Atualizações compatíveis também corrigiram cross-spawn, sharp usado pelo Next e a cadeia @vercel/functions/OIDC. Gate45 testes, tipos, camadas e build repetido na versão corrigida. Não houve alteração da hero, fotos, receitas, preços ou estado operacional.

Auditoria de runtime passou de17 alertas (2 críticos/7 altos) para8 (0 críticos/2 altos/6 moderados). Restam zod3 declarado mas sem importação no código da King, ws8.18 compartilhado com ferramentas Cloudflare antigas e peer opcional de functions (a King usa Pool pg), minimatch do SDK Queues e ferramentas Drizzle/esbuild. Isso é evidência de inventário, não garantia de inexistência de risco. Não foram aplicados downgrades nem trocas de major sugeridos por audit fix --force. Ferramentas de desenvolvimento legadas também exigem revisão futura antes de serem adotadas como runtime; o runtime publicado é Next16.5.0. Relatórios privados runtime-audit.json, patched-runtime-audit.json e patched-gate.log no workspace.

Aviso primário considerado: https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw. Release: https://github.com/vercel/next.js/releases/tag/v16.5.0.

As mesas usam o mesmo documento King persistido em Neon, com campos opcionais compatíveis com dados anteriores. O endereço público configurado em KING_APP_URL é a base dos QR Codes em produção. Imprima os códigos destinados aos clientes pelo painel publicado. O painel local gera links localhost para testes. Notificações push exigem permissão e inscrição de cada aparelho. A sineta contínua exige painel aberto e áudio liberado pelo navegador.
