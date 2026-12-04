# Validação — 02/12/2026

- Gate: TypeScript, verificador de camadas com autoverificação, 27 testes de negócio e build Next aprovados.
- Último build, após correções visuais: aprovado. Rotas públicas/admin/APIs locais retornaram 200.
- UI: King Duplo → detalhes → sacola → entrega → dinheiro com R$ 50,00 → revisão → pedido KB-0001 recebido no admin. Total R$ 35,90 e troco R$ 14,10.
- Pedido de QA removido; zero pedidos restantes e numeração inicial disponível.
- Admin: acesso direto, quatro produtos/fotos, formulário de edição e gravação confirmada. Preço e pausa refletidos na API pública, valores originais restaurados. Origem externa retorna 403.
- Casos automatizados: quatro pagamentos, validação de endereço/troco, estoque e concorrência, cancelamento sem reposição dupla, etapas, histórico de clientes, períodos da Bahia, caixa, persistência, snapshots e reenvios idempotentes.
- Desktop 1440×900: hero termina exatamente na altura 900, fonte Poppins, todas as imagens carregadas. Marca e bordas dos controles conferidas.
- Celulares: 390×844 e 320×740 sem overflow horizontal. Formulário admin 358px em viewport 390px, rolagem interna disponível. Preferência reduced-motion respeitada.
- Console final: zero erros ou avisos.

Limites desta entrega: desenvolvimento local com arquivo por processo, sem autenticação por solicitação do usuário. Publicação, banco multi-instância, processamento financeiro e cardápio oficial não fazem parte desta versão. A fonte da logo disponível tem resolução limitada; documentada em ASSETS.md.
