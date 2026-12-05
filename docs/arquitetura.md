# Arquitetura

Next.js 16.3.4, React 19.2.6, TypeScript 5.9.3 e CSS. A stack foi mantida da referência pedida pelo usuário.

| Camada | Arquivos | Responsabilidade |
|---|---|---|
| Domínio | `domain/king-cart.ts`, `king-checkout.ts`, `king-admin.ts`, `king-submission.ts` | Centavos, validação, limites, relatórios e identidade dos envios |
| Persistência/ações | `lib/king-store.ts`, `king-local-store.ts` | Registro `createKingStore`, transações serializadas e gravação atômica |
| Integração | `lib/king-order-service.ts`, `king-request-policy.ts`, `app/api/king/`, `app/api/catalog/` | Mesma origem, corpos, erros e endpoints |
| UI | `components/king-storefront.tsx`, `king-hero-main.tsx`, `king-admin*.tsx`, sacola e dialogs | Estado visual e chamadas de APIs |

UI depende do domínio e das APIs; APIs dependem do serviço e ações; persistência depende do domínio. Importações entre arquivos de domínio são permitidas. Referências legadas não ativas foram preservadas inicialmente para continuidade; não há rotas legadas, auth ou integrações externas expostas no build.

`check-layers.mjs` verifica imports/export-from literais, aliases diretos e importações dinâmicas literais. Não resolve importações construídas em runtime. Regras existentes: domínio não importa UI/framework/banco, cliente não importa actions/db/server-only e rotas não importam runtime Cloudflare. A autoverificação exercita exemplos permitido e proibido.

Ações existentes têm identificadores em `manage`: `store`, `product`, `availability`, `price`, `stock`, `featured`, `finance`; além de criação do pedido, avanço/cancelamento e taxa. Os contratos são validados no domínio. Falhas usam `KingOrderError` e respostas sem cache. A camada HTTP só libera a origem local nesta fase.

O armazenamento em arquivo é por processo e adequado ao servidor local de desenvolvimento. Implantação com múltiplas instâncias exige banco e transações correspondentes. `.king-local/` nunca deve entrar em um pacote público.

Notificações independentes: validação pura em `domain/king-push.ts`, aparelhos/chaves em `lib/king-notifications.ts` e integração Web Push local em `lib/king-push-service.ts`. Eventos são gravados na mesma transação que cria o pedido; confirmados por aparelho, repetidos com backoff apenas para alvos pendentes e expirados após24h. `after` dispara após a resposta sem atrasar o checkout; um único temporizador do processo retoma a fila. `/api/king/admin/notifications` aplica a mesma política de origem local, corpo limitado e erros sanitizados. O worker próprio não faz cache nem transmite recibos/diagnósticos externos; abre somente o admin da própria origem.

Fotos opcionais de novos produtos usam ícone genérico explícito de ausência de foto, preservando imagens e proporções aprovadas dos lanches. `featured` só controla sugestões na sacola, não muda o tamanho dos cards do cardápio.


Cardápio real: priceOnRequest é opcional no produto; preço0 só representa consulta, nunca pedido gratuito. kingProductLimit e validação do checkout recusam itens consultáveis; manage price confirma valor positivo e desmarca consulta. importCatalog é manutenção local, sem endpoint público: valida lote/IDs, exige catálogo esperado e protege pedidos em andamento; substitui somente IDs explícitos, preservando estado de gestão e snapshots. Fonte auditável em data/king-menu-source.json.


Acompanhamento: domain/king-tracking.ts define token válido, caminho local e projeção pública explícita. createKingStore gera trackingToken aleatório junto da compra, preserva em retries e track retorna somente recibo público. API GET /api/king/tracking/[token] usa o serviço local sem cache; a página /pedido/[token] consome essa projeção. UI consulta3s sem sobreposição, pausa oculta, aborta ao sair e para em terminais. Checkout navega só após resposta confirmada; admin oferece o link nos detalhes. Documentação/validação em docs/ACOMPANHAMENTO-CLIENTE.md.


05/12/2026: runtime de nuvem autorizado. king-cloud.ts seleciona pool exclusivo validado e king-postgres-store.ts implementa documentos JSONB com locks transacionais. Estado privado de notificações usa a mesma interface de persistência e chave separada. APIs administravas verificam sessão Better Auth quando fora do modo local; login dedicado, cadastro público fechado. Consumidor Vercel Queues é privado, com outbox persistente e retry. Detalhes em docs/DEPLOY-NEON.md.
