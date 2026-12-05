# King Burger Petiscaria

Vitrine e gestão de delivery adaptadas da cópia Brasil Burguer, em Next.js 16, React 19 e TypeScript. Projeto independente com desenvolvimento local e publicação em Vercel/Neon.

Hero atual: “Aqui na King Burguer, o rei é você.”, com fotografia única do hambúrguer e coroa, vapor fino automático e botão amarelo com seta em círculo escuro. Textos selecionáveis e layout adaptado para PC e celular. Detalhes em `docs/HERO-APROVADA.md`, `docs/HERO-REI-VOCE.md` e `docs/HERO-CTA-APROVADO.md`.

## Abrir

Requer Node.js 24. As dependências já estão disponíveis nesta máquina. Em outra máquina, execute `npm ci` primeiro.

```powershell
npm run dev
```

- Vitrine: http://127.0.0.1:5190
- Admin sem login: http://127.0.0.1:5190/admin
- Verificação completa: `npm run gate`
- Versão otimizada: `npm run build`, depois `npm start`.

## O que funciona

Cardápio com busca e filtros, detalhes dos produtos, sacola, entrega e pagamento (Pix, crédito, débito ou dinheiro com troco), revisão e envio dos pedidos ao admin. Dashboard, fluxo de pedidos, cadastro e edição de produtos, fotos locais, preços, estoque opcional, clientes, financeiro e sineta com painel aberto. Paridade funcional do Point adaptada à King: navegação mobile com Mais, evolução do caixa, histórico completo, campos de bebidas/acompanhamentos e sugestões na sacola.

Os pedidos e alterações são persistidos em `.king-local/orders.json`, fora da pasta pública. O catálogo em `data/king-menu.json` é a semente inicial; após alterações no admin, o arquivo de operação prevalece. Não edite ou apague esse arquivo para atualizar apenas a semente.

O admin abre diretamente somente no desenvolvimento local. Em Vercel, pedidos/catálogo/gestão são persistidos no Neon exclusivo e o admin exige login Better Auth do proprietário. A publicação começa sem o histórico local de clientes, por escolha expressa do usuário. Configuração e evidências em `docs/DEPLOY-NEON.md`.

## Cardápio real

Fonte fornecida pelo usuário: cardápio King de agosto de2026.16 hambúrgueres,12 petiscos,20 drinks (sabores separados),28 bebidas:76 produtos com fotos ilustrativas geradas conforme a descrição. Todas as doses e o whisky servido em dose foram removidos por solicitação do usuário. Nomes/ingredientes/preços em `data/king-menu.json`, transcrição e hash do PDF em `data/king-menu-source.json`, prompts em `docs/CARDAPIO-REAL-PROMPTS.json`.

Os20 itens cujo valor está “A consultar” não podem ser adicionados ao pedido até receberem um preço confirmado em Preços e entrega no admin. A foto/coroa/vapor da hero permanecem os mesmos. Detalhes de interpretação e validação em `docs/CARDAPIO-REAL.md`.

## Notificações do admin

Em Notificações, use Ativar neste aparelho e conceda a permissão do navegador. Depois use Testar aviso. É possível renomear/remover aparelhos e desativar os avisos. No iPhone/iPad, instale o painel na Tela de Início antes de ativar. No modo local o servidor precisa continuar ligado; na publicação os avisos usam HTTPS, estado persistente no Neon e Vercel Queues para entrega/repetição. A ativação precisa ser feita por aparelho na origem online.

Chaves e inscrições próprias ficam em `.king-local/notifications.json` no modo local, ou no documento privado de notificações do Neon em nuvem; nunca no catálogo ou Git/ZIP. A fila do pedido é durável e a atualização do worker acontece em todas as visitas ao admin. Não usa banco, credencial, endereço de receipt ou serviço do Point. Entrega real exige permissão e provedor disponível. Auditoria, adaptações e validação em `docs/ADMIN-PARIDADE-POINT.md`.

Para QA isolado, `KING_DATA_DIR` pode apontar para uma pasta separada antes de iniciar um segundo processo local. Nunca compartilhar a mesma pasta entre processos.


## Acompanhamento do pedido

Após confirmar o envio, o cliente abre automaticamente `/pedido/[token]`, com resumo, link copiável e status atualizado conforme o admin a cada3 segundos. Etapas: Recebido, Em preparo, Saiu para entrega, Concluído; cancelamento também aparece. Link aleatório exclusivo, persistido/idempotente, sem expor dados pessoais na consulta. Documentação em `docs/ACOMPANHAMENTO-CLIENTE.md`.
