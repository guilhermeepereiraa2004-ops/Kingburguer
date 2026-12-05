# Mesma fotografia em 2× —04/12/2026

Pedido explícito do usuário: a mesma foto, exatamente o mesmo conteúdo, com mais qualidade. A fotografia juicy-v4 não foi regenerada nem redesenhada.

Criados `public/king-burguer/hero-royal/burger-crown-juicy-v4-2x.png` e `.webp` a partir do PNG original1672×941, por interpolação determinística Lanczos3 em3344×1882. Mesma proporção, sem recorte, ajuste de cores, nitidez artificial ou síntese de novas texturas. A máscara juicy-matte-v4 foi ampliada pelo mesmo método e fator; a composição SVG mantém as coordenadas1672×941.

O WebP é sem perdas em relação ao PNG ampliado. O original permanece preservado. Isso aumenta a densidade de pixels e pode suavizar a apresentação em telas ampliadas, mas **não recupera detalhes reais ausentes na imagem original**. Não chamar a ampliação de uma nova captura de maior definição nem prometer ganho de detalhe óptico.

O serviço de upscale consultado expôs uma versão regional diferente da versão aceita no esquema da ferramenta; nenhum processamento pago ou upload foi iniciado. Não foi utilizada IA generativa ou fallback de API. A restrição do usuário a manter exatamente o conteúdo foi atendida por processamento local de pixels, sem prompt criativo.

Foto e máscara são consumidas por `components/king-reference-art.tsx`. Layout, coroa, ingredientes, fundo, fumaça, textos e botões preservados. Evidência numérica de ampliação/retorno à dimensão original em `work/hero-2x-check.json` no workspace.

Validação: gate completo aprovado com27 testes, tipos, camadas e build. PC1350×760 e mobile390×844 inspecionados; mesma composição, camadas alinhadas, sem overflow, vapor em reprodução e console sem erros. WebP ampliado da foto3.517.456bytes; alfa1.680.752bytes. A dimensão dobra em cada eixo e o número de pixels quadruplica, sem informação óptica nova. Prévia5190 PID15028.
