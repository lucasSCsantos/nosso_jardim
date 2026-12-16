# 07: Novidades no álbum

**What to build:** Encontrar uma lembrança acrescentada depois da primeira visita no mesmo navegador.

**Blocked by:** 01

**Status:** resolved

- [x] Uma gravação concluída com fotos novas ou primeiro bilhete produz uma novidade por operação, mesmo com várias fotos.
- [x] Corrigir o bilhete, cancelar ou falhar ao salvar não cria aviso.
- [x] A marca de novidade persiste após recarregar. Abrir a lembrança correta marca a novidade como lida, sem alterar a outra ocorrência da data.

## Answer

O botão **Álbum** soma as novidades visíveis. As lembranças com avisos aparecem primeiro, com a quantidade de gravações ainda não vistas. Uma gravação com várias fotos e um primeiro bilhete conta uma vez.

A prévia automática após salvar mantém o aviso. Abrir a lembrança pelo álbum, calendário, marcador ou pelas fotos da carta marca as gravações vistas daquele jardim e daquela data. A carta por si só não marca as fotos como vistas.

O IndexedDB guarda o total de atualizações e se já houve bilhete. O navegador registra a última atualização lida por jardim e data no localStorage. Registros antigos começam sem avisos.

Execute `node check.mjs --news` com a prévia na porta 4173. O teste inclui cancelamento, correção, transação abortada e recarga offline.
