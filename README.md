# King Burger Petiscaria

Vitrine e gestão de delivery adaptadas da cópia Brasil Burguer, em Next.js 16, React 19 e TypeScript. Desenvolvimento local independente.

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

Cardápio com busca e filtros, detalhes dos produtos, sacola, entrega e pagamento (Pix, crédito, débito ou dinheiro com troco), revisão e envio dos pedidos ao admin. Dashboard, fluxo de pedidos, cadastro e edição de produtos, fotos locais, preços, estoque opcional, clientes, financeiro e sineta com painel aberto.

Os pedidos e alterações são persistidos em `.king-local/orders.json`, fora da pasta pública. O catálogo em `data/king-menu.json` é a semente inicial; após alterações no admin, o arquivo de operação prevalece. Não edite ou apague esse arquivo para atualizar apenas a semente.

O admin abre diretamente, conforme solicitado para desenvolvimento. O servidor e as APIs funcionam localmente. A autenticação e a infraestrutura para publicação ficam para uma próxima etapa; não há conexão com banco, produção ou dados de outras hamburguerias.

## Cardápio de demonstração aprovado

| Produto | Valor |
|---|---:|
| King Duplo | R$ 32,90 |
| King Bacon | R$ 27,90 |
| King Clássico | R$ 21,90 |
| Batata King | R$ 19,90 |

Nomes, receitas, valores e fotos são ilustrativos, editáveis no admin. A taxa inicial de R$ 3,00 também é uma configuração de demonstração, editável em Preços e entrega. As formas de pagamento registram a escolha do cliente; não há processamento de cartão ou cobrança automática.

A marca, as cores e o endereço foram consultados no [perfil da King Burger](https://www.instagram.com/kingburguer07/). O destaque do cardápio exige login no Instagram; por isso os preços não são atribuídos à hamburgueria. A logo foi preservada do arquivo público disponível; uma versão vetorial original poderá substituir a imagem de perfil no futuro.

Poppins local com licença OFL. Fotos próprias geradas pela ferramenta integrada de imagens. Fontes e prompts em `docs/ASSETS.md`.

Para continuar o projeto, leia `AGENTS.md` e a documentação em `docs/`. A memória de sessão em `plan/` e `log/`, quando disponível no checkout local, não é enviada ao GitHub; os critérios de aceite ficam em `docs/acceptance.json`.
