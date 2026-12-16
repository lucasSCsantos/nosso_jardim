# 04: Espera, introdução e ensaio

**What to build:** Preparar o presente no mesmo navegador, simular a estreia e deixá-la disponível para a destinatária.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Antes de 19/12/2026 às 18h em São Paulo, a visita normal exibe apenas a espera, inclusive após recarregar.
- [x] Ao chegar o horário, liberar a introdução sem exigir recarga. Cada toque avança uma mensagem até Ver do início.
- [x] O ensaio temporário permite simular a estreia antes do horário. Reiniciar a primeira visita preserva jardins, fotos, bilhetes e cartas.
- [x] Sair do ensaio restaura o horário real e permite deixar a primeira visita pronta. A experiência continua funcional após remover o controle de testes.

## Answer

A visita normal espera até 19/12/2026 às 18h de São Paulo. Três mensagens avançam por toque. **Ver do início** conclui a introdução e entra no jardim. A reprodução de 20 segundos pertence ao item 05.

No mesmo navegador, abra `/?ensaio=1` para simular a estreia às 18h ou `/?ensaio=preparar` para editar o jardim na hora real. O ensaio usa as lembranças reais e não marca a introdução como vista. Para entregar, escolha **Ensaio → Reiniciar primeira visita** e depois **Ensaio → Sair do ensaio**. A saída volta a `/` sem o controle temporário. A espera é uma apresentação local.

O Playwright conferiu a virada das 18h, a recarga, a retomada, o ensaio e a preservação offline de fotos e bilhetes dos dois jardins. O reinício remove apenas a marca de introdução concluída. A carta pertence ao item 06.
