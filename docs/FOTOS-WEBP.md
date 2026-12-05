# Fotos WebP —05/12/2026

Conversão determinística com Sharp/libwebp, modo lossless.90 imagens convertidas:89 PNGs do acervo de produtos e a logo JPG. As76 fotos do cardápio ativo estão incluídas; as três cenas da seção A King e a logo do admin também usam os novos arquivos. A fotografia, a máscara e o vídeo da hero já utilizavam seus formatos vigentes e continuam intactos.

## Qualidade e tamanho

As dimensões originais foram preservadas. Cada imagem foi decodificada antes/depois em sRGB RGBA e comparada byte a byte; RGB invisível sob alfa zero foi normalizado na comparação. Todas passaram. A conversão preserva o perfil ICC quando presente. Manifesto por arquivo com dimensões, tamanhos e SHA-256 dos pixels em data/king-photo-formats.json.

-90 conversões:195.931.585 para139.217.962 bytes, aproximadamente29% de redução.
-76 fotos ativas:159,28 MiB para112,69 MiB, aproximadamente29% de redução.
-Sem redimensionamento ou mudança nos ingredientes, enquadramento ou composição das fotografias.

Os novos nomes terminam em -lossless.webp. Originais PNG/JPG e versões anteriores continuam no acervo para recuperação e compatibilidade com referências antigas. Ícones de instalação192/512 permanecem PNG; são ícones técnicos, não fotos do cardápio. O Next Image mantém sizes/quality existentes; o ganho acima se refere aos arquivos originais usados como fonte, não a uma medição de velocidade da página.

## Cadastro e publicação

Semente atualizada em data/king-menu.json; referências da logo/favicon e seção A King atualizadas. A migração scripts/migrate-king-photo-paths.mjs altera somente products[].image em cada armazenamento, com backup privado e comparação de todos os demais campos. Não recria produtos nem importa pedidos entre ambientes. Endpoints e bancos ficam restritos à King na conta guilhermee.p2004@gmail.com.

A migração de produção exige que os76 arquivos já respondam200 e Content-Type image/webp no domínio publicado. Isso permite publicar os assets antes de mudar as referências do Neon, mantendo as imagens anteriores disponíveis durante a transição.

Conversor reproduzível: node scripts/convert-king-photos-webp.mjs. Migração explícita: local, qa ou production. Parar a prévia antes da manutenção do arquivo local. Relatórios e backups privados em work/webp-photos no workspace; segredos/dados de clientes não fazem parte do Git nem do pacote fonte.
