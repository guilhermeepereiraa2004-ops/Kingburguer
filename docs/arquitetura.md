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

Ações existentes têm identificadores em `manage`: `store`, `product`, `availability`, `price`, `stock`, `finance`; além de criação do pedido, avanço/cancelamento e taxa. Os contratos são validados no domínio. Falhas usam `KingOrderError` e respostas sem cache. A camada HTTP só libera a origem local nesta fase.

O armazenamento em arquivo é por processo e adequado ao servidor local de desenvolvimento. Implantação com múltiplas instâncias exige banco e transações correspondentes. `.king-local/` nunca deve entrar em um pacote público.
