# Login persistente e ações do financeiro —16/12/2026

O financeiro agora mantém **Venda avulsa** e **Novo lançamento** no mesmo grupo, à direita do filtro de período e alinhados pela base dos campos. Em telas menores, o grupo fica abaixo do filtro; até360px, os botões ficam empilhados. Alvos de pelo menos44px e rótulos completos. Os formulários, preços, pagamentos e idempotência permanecem iguais.

## Sessão

A sessão anterior tinha12horas e podia expirar antes da abertura do painel no dia seguinte. Agora o login é persistente com400dias e renovação por uso a cada24horas, sem timer de encerramento diário ou ao fechar a aba/app. O formulário envia `rememberMe:true`. O token continua em cookie HttpOnly, Secure em produção e SameSite=Lax; não é copiado para localStorage. O banco continua verificando a sessão e a identidade do proprietário, sem cache de autorização em cookie.

Havia também um desencontro possível: `getSession` atualizava a expiração no servidor, mas seu `Set-Cookie` não era repassado nas respostas do admin. `readKingAdminSession` separa leitura de páginas (sem renovação, porque Server Components não escrevem cookies) da autorização das APIs (renova e entrega cabeçalhos). `localOrderRequest` repassa os cookies renovados tanto no sucesso quanto em erros da ação e mantém `Cache-Control:no-store`. Isso inclui polling de pedidos, notificações e reconhecimento de mesas pelo worker, sem timer de background adicional.

Sessões antigas de12horas que ainda forem válidas são prolongadas na próxima API autenticada, sem migração de dados ou troca de token. Sessões já vencidas/revogadas não são reativadas; nesses casos é necessário entrar novamente. Clicar em **Sair** continua invalidando o token no banco e removendo o cookie, sem retorno automático à conta com um token antigo. Redefinir senha, remover a conta ou uma revogação explícita também continuam encerrando sessões.

Não é tecnicamente possível garantir autenticação eterna num navegador: Chrome limita cada cookie a400dias; ele pode ser renovado durante o uso, mas o navegador/usuário pode apagar seus dados antes disso. A conta continua conectada entre dias e ao fechar/reabrir, enquanto o cookie válido estiver disponível. Após400dias completos sem qualquer uso autenticado, será necessário entrar novamente. Não há tentativas de recuperar a senha nem recriar sessão revogada silenciosamente.

Referências: [renovação de sessões do Better Auth](https://better-auth.com/docs/concepts/session-management), [limite de cookies do Chrome](https://developer.chrome.com/blog/cookie-max-age-expires), documentação local de Next `node_modules/next/dist/docs/app/api-reference/functions/cookies.md`.

## Avisos com o painel fechado

O push existente continua independente de a página do painel estar aberta. A mudança de sessão evita que o clique no aviso do dia seguinte encontre o login vencido em12horas. Permissão de notificações, assinatura do aparelho, conexão e políticas do sistema continuam sendo necessárias. O worker de notificações e a lógica da sineta não foram alterados. Não foi feito um novo disparo a aparelhos físicos nesta entrega.

## Evidências

- `npm run gate`:93testes (11PWA/sessão +82existentes), TypeScript, camadas e build aprovados. Lint sem erros; um aviso preexistente de navegação completa após login.
- `tests/king-session.test.mjs`: cookie persistente/seguro, permanência entre dias, atualização de sessão antiga ainda válida, leitura sem perder renovação, renovação diária enviada ao navegador, ausência de repetição de escrita, logout real/replay negado, sessão vencida e verificação de proprietário/e-mail.
- `work/test-admin-session-browser.cjs`: servidorHTTP isolado com BetterAuth real e adaptador em memória; Chrome fechado e reaberto com perfil temporário preservou o cookie HttpOnly. Antes de abrir o painel, a API retornou os pedidos sintéticos e renovou cookie e banco. **Sair** removeu o cookie e o acesso passou a401. Sem tocar em contas de produção.
- `work/test-finance-toolbar.cjs`: sete larguras320/390/600/844/1024/1366/1920, botões agrupados/alinhados sem overflow, abertura dos dois formulários, venda avulsa Pix, saída manual e período. Login enviou `rememberMe:true`. Capturas inspecionadas.
- Relatórios: `work/admin-session-qa/{session-browser,finance-browser}.json`; imagens `finance-*.png`; logs `work/admin-session-{gate,tests,lint,browser}.log` e `work/finance-toolbar-browser.log`.

Estas correções estão locais e não foram incluídas na publicação anterior do PWA (`821aaca`). O PWA já está em produção no deploy `dpl_Feg1gSEo4pVH1kTBfxyBBZuJ2nRn`; provas em `work/pwa-production/report.json` e `work/pwa-release/deployment.json`. Nenhuma mudança de credenciais, dados comerciais ou novos avisos para celulares durante a validação.
