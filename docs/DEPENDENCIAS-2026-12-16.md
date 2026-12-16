# Correção de dependências — 16/12/2026

Solicitação: resolver os alertas de dependências identificados na revisão do site. Alterações preparadas localmente; publicação no GitHub/Vercel ainda pendente.

## Resultado das auditorias npm

| Escopo | Antes | Depois |
|---|---|---|
| Produção (`npm audit --omit=dev`) | 8 alertas: 2 altos e 6 moderados | 0 |
| Completa, incluindo desenvolvimento (`npm audit`) | 20 alertas: 1 crítico, 10 altos e 9 moderados | 0 |

As contagens representam avisos conhecidos pelo registro npm consultado nesta data. Não representam um teste de invasão nem uma garantia de ausência de outros problemas no software.

## Mudanças

| Dependência | Tratamento |
|---|---|
| Zod | Atualizado de 3.25.76 para 4.6.7. Mantido o import `zod/v4` do helper de conectores e validados envelopes de sucesso/falha, remoção de campos internos e respostas inválidas. |
| ws | A versão 8.18.0 saiu da árvore com a remoção das ferramentas antigas que a instalavam. A King usa Pool PostgreSQL, sem depender desse pacote. |
| minimatch da fila | 10.2.6 → 11.0.10, por override restrito a `@vercel/queue`. O SDK foi mantido em 0.11.0. |
| semver | Atualizado nas faixas existentes: 6.3.1 → 6.3.2 e 7.8.0 → 7.8.6. |
| sharp | Declarado explicitamente em produção na versão 0.35.6, também usada pelo Next. A cópia acessível aos testes vinha antes de uma ferramenta antiga; a instalação limpa revelou essa dependência implícita. |

Ferramentas de desenvolvimento sem importações, configuração ou comandos ativos na King foram retiradas: `@cloudflare/vite-plugin`, `@vitejs/plugin-react`, `@vitejs/plugin-rsc`, `drizzle-kit`, `react-server-dom-webpack`, `vinext`, `vite` e `wrangler`. A aplicação mantém Next 16.5.0, React 19.2.6 e Node 24. Os tipos Cloudflare usados por declarações legadas foram preservados; eles não carregam essa cadeia de execução.

O arquivo `package-lock.json` foi regenerado pelo npm. Não foi usado `npm audit fix --force`, nem foram aplicados os downgrades de SDK sugeridos pela correção automática.

## Override da fila

O SDK 0.11.0 declara minimatch `^10.2.4`, cuja série ainda apresentava alertas. No SDK instalado, o uso é `minimatch(sourceFile, pattern)` para localizar callbacks em desenvolvimento. O override afeta somente essa dependência da fila, sem substituir cópias utilizadas por ESLint ou outras ferramentas.

O teste de compatibilidade resolve minimatch a partir do próprio SDK, valida os padrões das rotas Next e confirma as APIs `QueueClient.send` e `QueueClient.handleCallback`. Rever esse override quando uma atualização do SDK incorporar uma versão corrigida de minimatch; não removê-lo mantendo uma versão afetada.

## Validação

- `npm ci` com o lockfile final: aprovado.
- Auditorias completas e de produção: zero alertas após a instalação limpa.
- `npm ls --all`: árvore válida.
- Gate com 82 testes, TypeScript, camadas e build de produção: aprovado.
- Novos testes de compatibilidade em `tests/king-dependencies.test.mjs`; lint aprovado.
- Navegador: pedidos e todas as etapas, arraste/cancelamento, financeiro e venda avulsa com pagamento, impressão/acompanhamento e telefone copiável aprovados em larguras de 320 a 1920 px.
- Mesas: QR idêntico após renomear, impressão em PDF, persistência após reiniciar, segundo chamado e exclusão aprovados. Sineta repetiu em dois painéis e parou nos dois ao reconhecer; não houve envio a aparelhos reais.
- Hero: 21 cenários de abertura, histórico, recarga e links diretos aprovados em PC e celular em pé/deitado; correção de rolagem preservada.
- Otimização de imagens: produto e logo retornaram HTTP200/image-webp e foram decodificados com sharp. Capturas de contato e impressão inspecionadas.

As verificações de navegador usam dados sintéticos locais e não enviam pedidos, chamados ou notificações a aparelhos de produção. Evidências no workspace privado: `work/dependencies-*-final.json`, `work/dependencies-clean-install-final.log`, `work/dependencies-gate.log` e `work/dependencies-ui/`.

As fotos, ingredientes, preços, credenciais, banco de produção e configuração de indexação não foram alterados. A correção anterior da rolagem da hero foi preservada.
