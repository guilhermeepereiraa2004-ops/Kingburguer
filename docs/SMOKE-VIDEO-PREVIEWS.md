# Prévias de fumaça — 03/12/2026

Gerações concluídas pelo ElevenLabs Creative Studio. Em03/12/2026 o usuário escolheu a opção1, “vapor fino e natural”, aplicada na hero sem gerar outro vídeo.

Fluxo: https://elevenlabs.io/app/flows/zoeMDNUAqYvfvtqxN4iL

| Opção | Intenção | Modelo | Duração | Resolução | Geração |
|---|---|---|---|---|---|
| 1 | Vapor fino e natural | Seedance 2.5 | 5,056s | 1280×720 | qANFaH4bqSB2UVu4XUXk |
| 2 | Vapor mais encorpado | LTX2 Fast | 6,12s | 1920×1080 | WPmLgKUK4ogWZK96e9Bk |

As duas gerações terminaram com status completed e sem falhas. A tentativa de gerar a opção2 também no Seedance foi recusada antes de iniciar por falta de créditos; o LTX2 Fast foi estimado em1454,4 créditos e aceito dentro do saldo restante. Não repetir gerações pagas sem novo pedido. Custo reportado: opção1 14004,66 créditos (USD2,800932); opção2 1454,4 créditos (USD0,29088). Estimativas não geraram cobrança.

Os players do retorno creative_show_flow_results exibem os dois vídeos; URLs assinadas de mídia não foram persistidas. Arquivos continuam na biblioteca ElevenLabs. A escolha posterior da opção1 autorizou sua aplicação; a opção2 continua somente como prévia.

## Prompt da opção1

Locked-off wide shot, realistic hot-food steam rising continuously from a small source at bottom center into a uniform pure black background. Fine translucent warm-gray filaments curl upward and gradually disappear. Soft amber rim light, premium food photography realism, smooth natural movement. Only vapor is visible: no burger, no objects, no floor, no typography, no camera movement, no cuts, no strobing, no opaque fog, no flames. Short silent clip suitable for seamless compositing. Version A: especially delicate, sparse wisps like steam from a fresh hot burger. Thin semi-transparent strands, gentle constant upward drift, natural changing curls, slow graceful convection. Keep the steam alive and visibly flowing without billowing into clouds.

## Prompt da opção2

Locked-off wide shot of moderately full, translucent warm-gray food steam rising steadily from a small source at bottom center on a pure uniform black background. Several delicate filaments twist together and curl outward with smooth continuous convection, becoming increasingly transparent as they rise, softly rim-lit in amber like premium hot-burger food photography. Only vapor, no objects, burger, floor, text, flames, opaque clouds, camera movement, cuts or flicker; silent short clip designed for clean compositing and a smooth loop.

## Remoção do efeito

KingReferenceArt não importa nem monta KingSmokePhoto; removidos canvas WebGL, RAF, observadores de animação e controle de pausa dessa hero. A foto original pode conter fumaça impressa estática; esta tarefa removeu a animação sobreposta. O módulo antigo permanece inativo como histórico.

Gate aprovado: tipos, camadas,27 testes e build (work/hero-remove-smoke-gate.log).
Na prévia5190: canvases de fumaça0, controles de movimento0, data-motion removed nas duas composições e console limpo. Prévia PID24048.



## Aplicação da opção1 —03/12/2026

Escolha expressa: “vapor fino e natural”. Recuperada a geração qANFaH4bqSB2UVu4XUXk da biblioteca, sem nova geração/cobrança. Master local temporário em work/vapor-fino-master.mp4 no workspace desta conversa; vídeo fonte1280×720,24fps,121frames (5,042s; contêiner5,056s). Derivado distribuído: public/king-burguer/hero-royal/vapor-fino-natural.mp4, H264/yuv420p, sem áudio, faststart. Loop4,542s: primeiro meio segundo transferido para uma fusão de0,5s no final. Não foi regenerado o conteúdo do clipe.

Reprodução nativa com autoplay/muted/playsInline/loop, pausa acessível, suspensão fora da hero e com documento oculto. O efeito explicitamente escolhido inicia ativo, inclusive no ambiente local que anuncia prefers-reduced-motion; o controle de pausa fica disponível. Sem RAF/canvas/filtros de deformação na fotografia. Opacidade0,6, fade radial e composição screen; máscara de proteção do lanche em coordenadas proporcionais. No mobile removido overflow do quadro interno que cortava vapor na horizontal.

QA: screenshots1672×941 e390×844, vídeo readyState4 e tempo avançando; composição oculta pausada. Pausa/retomada verificadas. Gate completo aprovado com27 testes. Prévia5190 PID30192 recarregada, vídeo ativo e console limpo. Revisão estética final pelo usuário ainda pendente.
