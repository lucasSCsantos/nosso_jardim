# 03: Polaroid e destaque

**What to build:** Tocar em uma flor com foto, vê-la crescer em destaque atrás da Polaroid e ler o bilhete.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] O toque na flor ou no marcador abre a mesma lembrança. Arrastar a cena não abre a foto.
- [x] A moldura branca exibe uma foto por vez com a data em estilo manuscrito. Deslizar ou usar controles permite percorrer todas na ordem de inclusão.
- [x] A flor permanece visível ao fundo. Fechar restaura escala, câmera e foco. Com movimento reduzido o destaque é imediato.
- [x] Flores comuns sem foto não reagem. A carta de encerramento mantém sua interação própria.

## Answer

Tocar na flor ou no marcador destaca a flor e abre uma Polaroid com data manuscrita. O papel mantém a proporção 88 × 107 e a imagem ocupa uma janela quadrada de lado 79 na mesma escala. Quando há texto, o bilhete manuscrito fica em papel quadriculado junto à borda inferior da foto, com rolagem independente. Uma foto sem texto aparece sozinha. Uma lembrança sem foto exibe apenas um bilhete amarelo, inclusive na abertura. A inclinação e a virada afetam apenas a Polaroid. As fotos seguem a ordem de inclusão e podem ser percorridas por gesto, botões ou setas do teclado. Fechar restaura a câmera e o foco. Bilhetes sem foto continuam disponíveis no álbum e no calendário. A carta de encerramento pertence ao item 06.

O Playwright verificou os controles offline, os arrastes na cena e no marcador, o retorno do foco após a mudança de hora e a ordem das fotos antigas. As capturas foram conferidas em 390 × 844 e 1280 × 800.
