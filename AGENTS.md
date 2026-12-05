# King Burger Petiscaria — instruções para agentes

Projeto independente criado em 02/12/2026, adaptado da cópia Brasil Burguer. Nunca alterar o projeto de origem para trabalhar nesta cópia.

## Entrada da sessão

Leia `plan/STATUS.md`, `plan/execution-plan.md`, `ROADMAP.md` e as últimas entradas de `log/devlog.md`. Registre a raia em `plan/LANES.md` antes de editar. Uma raia, `/root`, sem delegação nesta entrega.

## Regras de ouro

- Admin sem login somente no desenvolvimento local, por instrução expressa do usuário. Deploy/Neon autorizados em05/12/2026 exclusivamente em guilhermee.p2004@gmail.com. Em nuvem o admin exige sessão Better Auth e proprietário verificado. Nunca desproteger APIs administrativas.
- Não reutilizar credenciais, banco, pedidos, clientes, hospedagem ou configurações da Brasil Burguer ou Point.
- O cardápio real usa o PDF de agosto2026 fornecido pelo usuário em04/12/2026. Ver docs/CARDAPIO-REAL.md e data/king-menu-source.json. Fotos continuam ilustrativas; valores a consultar não podem virar pedidos de valor zero. Não atribuir receitas/preços ao Instagram.
- Hero vigente: seguir `docs/HERO-APROVADA.md` e a própria arte `public/king-burguer/hero-royal/approved-reference.png`. O usuário rejeitou a reconstrução com outro burger e pediu o visual exato. Não reintroduzir ingredientes regenerados, explosão grande ou mudanças de proporção sem novo pedido.
- Preços em centavos. Servidor recalcula o pedido e valida estoque, disponibilidade, taxa, troco e idempotência.
- Preservar snapshots dos pedidos e envios incertos. Não persistir dados de formulários de clientes no navegador. Estoque só muda pelas ações transacionais.
- Nunca registrar segredos. Fontes e direitos de assets em `docs/ASSETS.md`.

## Arquitetura, comandos e validação

Mapa em `docs/arquitetura.md`. Gate: `npm run gate` (TypeScript, camadas, testes e build). Verificador: `npm run check:layers`. Catálogo: `docs/acceptance.json`; relatório: `node scripts/report-acceptance.mjs`.

`npm run dev` abre a porta 5190; `npm start` serve o build otimizado. Inspecionar desktop, celular e admin com o navegador/CUA; ler a documentação local de Next em `node_modules/next/dist/docs/` antes de novas mudanças de framework. Alteração de UI exige screenshot e inspeção.

Regras de negócio em `domain/king-*.ts`; ações transacionais no registro `createKingStore` em `lib/king-store.ts`. A UI chama as APIs `app/api/king/`, que usam o registro compartilhado com persistência local ou Neon exclusivo. Ver docs/DEPLOY-NEON.md. Domínio não importa React/Next/UI/banco; cliente não importa servidor. Os módulos legados restantes foram copiados como referência de paridade e não ampliam o escopo autorizado.

Memória em `plan/` e `log/` é local e está ignorada pelo Git. Não criar repositório ou fazer deploy por simples continuação desta sessão. Atualize STATUS, gaps, ROADMAP e devlog com evidência real e libere a raia ao concluir.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

Publicação: team_Nc0ZGY5LzE0lSUncNH5rw4Wx, projeto kingburguer. Conta guilhermee.p2004@gmail.com. Neon hidden-wildflower-32054710, databases king_burguer/king_burguer_test. Usuário decidiu iniciar online sem pedidos antigos; nunca enviar histórico local de clientes sem nova autorização explícita. Não usar a conexão genérica DATABASE_URL para dados de outra loja; runtime King exige KING_DATABASE_URL e host/database esperados.
