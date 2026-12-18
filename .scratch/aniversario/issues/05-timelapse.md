# 05: Ver do início

**What to build:** Rever o crescimento do primeiro ano em 20 segundos, do aparecimento da tulipa branca ao pôr do sol.

**Blocked by:** 01, 02, 04

**Status:** resolved

- [x] A sequência só começa ao escolher Ver do início. A tulipa branca inaugural aparece sozinha e é única.
- [x] Em 20 segundos de reprodução normal, as flores surgem em ordem cronológica até o aniversário, sem alterar dados salvos.
- [x] A cena termina com a tulipa dourada em destaque no centro ao pôr do sol. A carta aguarda o toque.
- [x] Oferecer pausa, retomada, salto ao final e repetição. Com movimento reduzido oferecer o enquadramento final sem percurso de câmera.

## Answer

Na introdução, a tulipa vermelha se recolhe primeiro para deixar a branca visível durante o giro da câmera. Para rever a história, escolha **Ver do início** no menu. O primeiro jardim aparece sem marcadores durante 20 segundos de reprodução. Pausar ou ocultar a aba interrompe a contagem. Pular e a preferência por movimento reduzido levam diretamente ao pôr do sol.

Os atalhos só ficam disponíveis depois da primeira entrada completa no segundo jardim. Nas repetições, **Repetir** reinicia a sequência. **Explorar jardim** volta à data e ao jardim selecionados. O toque na dourada para abrir a carta pertence ao item 06.

O teste `node check.mjs --replay` verifica a duração, a pausa, a repetição, a equivalência das cenas finais e o retorno ao histórico. As capturas ficam em `qa/`.
