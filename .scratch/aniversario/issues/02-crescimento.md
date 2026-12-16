# 02: Crescimento por hora

**What to build:** Ver o broto da data atual abrir gradualmente até o horário do pedido de namoro.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Em São Paulo, a flor inicia como broto às 0h, muda a cada hora cheia e fica totalmente aberta das 18h até o fim do dia.
- [x] Às 9h, a abertura está entre o broto e a flor plena. Reabrir ou retomar o aplicativo recupera o estágio correto.
- [x] Voltar ou avançar por datas passadas apenas remove ou mostra flores maduras. Voltar para hoje recupera o estágio atual.
- [x] A mudança de dia acrescenta a flor de hoje se a pessoa acompanhava o presente e preserva uma seleção histórica.

## Answer

A flor do dia cresce por etapas a cada hora cheia de São Paulo, da meia-noite às 18h. As flores anteriores aparecem maduras. A retomada atualiza o estágio e a virada do dia preserva uma data histórica selecionada.

O Playwright compara capturas às 0h, 9h, 10h, 18h e 23h, com o navegador em outro fuso. Também verifica a virada do dia com o calendário aberto e a volta para hoje.
