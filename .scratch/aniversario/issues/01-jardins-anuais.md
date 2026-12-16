# 01: Jardins anuais

**What to build:** Consultar um ano de namoro por vez e guardar lembranças distintas em cada jardim, inclusive na data comum.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Em 19/12/2026, a tulipa dourada ocupa a posição cronológica 366 do primeiro jardim e 1 do segundo.
- [x] Salvar fotos ou bilhetes distintos nessa data, recarregar e verificar que cada jardim conserva apenas seu próprio conteúdo.
- [x] Abrir dados do protótipo anterior preserva as fotos, a ordem e o bilhete no jardim original, sem duplicar registros em novas aberturas.
- [x] Somente o jardim selecionado aparece na cena. O calendário respeita seus limites e o álbum identifica o jardim de cada lembrança.
- [x] Contar por datas de calendário, incluindo 29 de fevereiro quando aplicável.

## Answer

O calendário permite abrir o próximo jardim a partir das 18h do aniversário em São Paulo e alternar entre os jardins abertos. O álbum identifica o jardim de cada lembrança. A leitura dos dados antigos preserva o conteúdo original e a primeira edição substitui a chave antiga na mesma transação.

O Playwright verificou o isolamento offline, a ordem das fotos do protótipo e as 367 flores no jardim que inclui 29/02/2028.
