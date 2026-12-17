# 06: Carta e passagem de ano

**What to build:** Abrir a carta pela flor de encerramento e escolher quando passar ao jardim seguinte.

**Blocked by:** 01

**Status:** resolved

- [x] Tocar na tulipa de encerramento abre a carta mesmo sem foto. Se houver fotos, oferecer acesso a elas a partir da carta.
- [x] Fechar a carta conserva o jardim. Reler ou abrir o próximo jardim repetidamente não duplica anos.
- [x] No aniversário, o novo jardim contém somente a tulipa dourada, sem conteúdo herdado. Nos dias seguintes, inclui os dias transcorridos.
- [x] Alternar entre jardins já abertos após recarregar. A tulipa inicial do novo ano não revela a carta anterior.

## Answer

Na cena final, toque na dourada. No jardim, toque na tulipa de encerramento ou no coração sobre ela. A partir das 18h do aniversário, a carta fica disponível mesmo sem fotos. **Ver fotos** abre as imagens daquele jardim e fechar a Polaroid retorna à carta.

Fechar preserva a cena. **Continuar** inicia a [passagem em 3D](../../../docs/apresentacao.md) do primeiro para o segundo jardim. As cinco frases avançam por toque. **Ver o 2º jardim** confirma a entrada e inicia o recuo. A HUD aparece depois que a câmera chega à visão geral. Se já foi aberto, a ação leva ao mesmo jardim. A tulipa de abertura não recebe a carta, as fotos ou o bilhete do encerramento.

O texto em `openLetter` em `main.js` é provisório. Substituir pela mensagem pessoal antes de entregar.
