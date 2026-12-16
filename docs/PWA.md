# PWA da King Burguer

Configuração da loja em 16/12/2026. O manifesto público tem identidade `/`, abre `/` sem fragmento, usa `standalone`, aceita ambas as orientações e mantém o fundo escuro `#100c09` da entrada. O rodapé oferece **Instalar app**: chama a janela nativa quando disponível e mostra instruções específicas para Android, iPhone/iPad ou computador nos demais casos. O botão fica oculto na janela do app instalado. A instalação depende de HTTPS em produção; localhost é exceção de desenvolvimento.

A sequência de abertura é **tela nativa com a logo circular → loader existente do nome/coroa → hero**. Não há splash HTML adicional, temporizador extra ou alteração dos 1720 ms de revelação e 2100 ms de voo. A coroa e a hero não foram modificadas. Ao retomar um app já aberto, o sistema pode restaurar sua tela em vez de iniciar uma nova abertura. A regra existente de omitir o loader ao restaurar uma posição fora da hero continua valendo.

## Abertura nativa e ícones

O Android monta a abertura com os ícones PNG de 192/512 px, nome e fundo do manifesto. O ícone comum é circular com cantos transparentes; a versão maskable tem fundo opaco e selo dentro da zona segura. O sistema escolhe a máscara e pode acrescentar elementos próprios: uma página web não controla o desenho final nem a duração da tela do sistema. Não existe espera artificial no código.

No iOS/iPadOS, `apple-touch-icon` de 180 px e 38 imagens `apple-touch-startup-image` cobrem os tamanhos declarados em `domain/king-pwa.ts`, em retrato e paisagem. Apenas a imagem correspondente ao media query deve ser usada. Dimensões não contempladas continuam dependendo do fallback do Safari. As telas são PNGs planos com a logo circular centralizada e sem fotografia pesada.

Referências: [manifesto e abertura do Chrome](https://web.dev/articles/add-manifest), [ícones e tela inicial Android](https://developer.chrome.com/docs/lighthouse/pwa/splash-screen), [configuração de apps web no Safari](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html).

## Cache e atualização

O worker público `/king-storefront-sw.js`, escopo `/`, é registrado em tempo ocioso **depois** da conclusão da entrada. Pré-cache contém somente uma página genérica de reconexão e dois ícones. Não se espera por seu registro para mostrar o site ou o nome.

Navegações da home usam a rede; sem conexão, exibem uma mensagem de reconexão, sem catálogo antigo nem confirmação fictícia de pedido. APIs, admin, mesas, acompanhamento, POSTs, imagens dinâmicas e respostas RSC não são interceptados. Não há cache de HTML da loja, dados pessoais, carrinho, preços ou respostas de pedidos. Assets estáticos podem ser guardados sob demanda, com limite de 80 entradas e tolerância a armazenamento negado/sem espaço. Atualizações de arte exigem URL versionada ou incremento do cache; alterações do worker exigem nova versão de cache quando o conteúdo for incompatível. O arquivo do worker tem cabeçalho de revalidação e registro com `updateViaCache: none`.

O admin mantém manifesto `/admin/manifest.webmanifest`, identidade `/admin` e worker `/king-admin-notifications-sw.js` com escopo `/admin`. O escopo mais específico continua atendendo o painel. A limpeza pública remove exclusivamente caches `king-storefront-*`, preservando `king-waiter-state-v1`. A preparação de push aguarda a ativação da própria inscrição administrativa, sem confundir `navigator.serviceWorker.ready` do worker público com a do admin. Não foi alterada a lógica de alarmes ou reconhecimento.

## Reprodução e verificação

- Recriar ícones/telas: `node scripts/generate-king-pwa.mjs` (Sharp já existente, sem nova dependência).
- Arte original: `public/king-burguer/admin-icon-512.png`, preservada. Layout SVG circular e versões rasterizadas em `public/king-burguer/pwa/`.
- Testes permanentes em `tests/king-pwa.test.mjs`, incluídos em `npm run gate`: manifesto, dimensões/alfa dos assets, política de cache e privacidade, fallback offline, limite/limpeza de cache e ativação independente do worker administrativo.
- QA isolado do workspace em `work/test-pwa.cjs`; evidências em `work/pwa-qa/` e logs `work/pwa-browser.log`, `work/pwa-gate.log`, `work/pwa-lint-final.log`.

Gate aprovado: 88 testes (6 novos de PWA e 82 existentes), TypeScript, camadas e build. Lint dos arquivos alterados sem erros, com três avisos preexistentes de variáveis não usadas no storefront. QA Chrome verificou 1366×768, 844×390 (UA Android), 390×844 (UA iPhone) e 320×568: manifesto sem erros, instruções por plataforma, modal rolável, ausência de overflow, voo2100ms, registro do worker somente após `done`, início no topo e botão oculto em standalone. Prompt e evento de instalação também exercitados com eventos sintéticos. Offline mostrou a página genérica com ícone carregado; admin/home mantiveram controladores separados. Regressão da hero passou 21 cenários de recarga, histórico, fragmentos e navegação manual, sem erros JS. Capturas inspecionadas. Um perfil Chrome temporário não anônimo retornou `installabilityErrors: []`; contextos isolados anônimos retornam somente `in-incognito`, limitação esperada do navegador. Prévia5190 confirmou manifesto200 e worker sem cache HTTP persistente.

Emulação de viewport/UA e CDP verificam os metadados, o código web e os critérios de instalação no Chrome. Não reproduzem a tela nativa de abertura de um Android/iPhone físico. Após publicação, a aparência e duração nativas precisam ser conferidas instalando o domínio HTTPS no aparelho. Não foram enviados avisos push nem alterados dados comerciais nestes testes. Publicação não executada nesta entrega.
