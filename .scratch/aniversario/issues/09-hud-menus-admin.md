# 09 — HUD, menus e painel local

**17/12/2026 · Concluído na versão local** · [Mapa do aniversário](../map.md)

## Ver flor do dia

**A câmera se aproxima da flor no ponto onde ela nasceu.** As outras flores e os marcadores ficam ocultos. A flor mantém a posição, a aparência e o estágio de crescimento que tinha no jardim.

Para hoje, vale o [crescimento por hora](02-crescimento.md) de São Paulo. À meia-noite aparece o broto. A cada hora cheia ele cresce um pouco, até a abertura completa às 18h. Se a vista ficar aberta, ela acompanha o relógio. Para datas passadas, a flor já aparece madura.

Na primeira versão, a flor era deslocada para o centro da cena e amadurecia em poucos segundos. Essa animação e o botão de repetição foram removidos. **Voltar ao jardim** ou **Esc** restaura a vista anterior. A reprodução do ano continua disponível em [Ver do início](05-timelapse.md).

## Navegação

| Controle | Comportamento |
| --- | --- |
| Nome do jardim, no alto à esquerda | Permite trocar entre os [jardins anuais](01-jardins-anuais.md) disponíveis. A liberação continua vinculada ao aniversário. |
| Menu | Reúne a troca de jardim, a escolha de data, a lembrança do dia selecionado e, quando disponível, **Ver do início**. |
| Data e setas | A data abre o calendário. Toque no mês para escolher outro mês ou use as setas da tela principal para avançar e voltar um dia. |
| Álbum | Continua permitindo adicionar fotos e editar bilhetes. O seletor de data e o campo de anexos seguem o visual do jardim. O campo mostra o nome do arquivo ou a quantidade de fotos. |

## Painel de edição

Com o preview local em execução, abra [o painel no computador](http://localhost:4173/admin). A rota `/admin` fica fora dos menus e exige mouse ou trackpad. O filtro de dispositivo é uma restrição de interface. O painel local não tem senha.

- **Álbum** — escolha o jardim, acrescente fotos ou revise um bilhete. O painel e o jardim usam as mesmas lembranças.
- **Apresentação** — edite as quatro frases de abertura e [ensaie a versão salva](http://localhost:4173/?ensaio=1). O texto da carta continua separado.
- **Música** — escute uma prévia, escolha um arquivo de áudio ou restaure a melodia original.
- **Jardins** — escolha a cor das pétalas por jardim ou restaure a paleta original. A tulipa inaugural branca e a dourada de aniversário mantêm suas cores.

Salve e reabra [o jardim em preparação](http://localhost:4173/?ensaio=preparar) no mesmo navegador, endereço e porta. As preferências ficam no IndexedDB local. Esta sessão não publicou mudanças nem sincronizou as preferências com outros aparelhos.

**Para depois** — permitir escolher modelos de flores diferentes por jardim.

## Verificação

O build e os testes locais passaram. Para repetir, execute `npm run build`, deixe `npm run preview` na porta 4173 e rode `node check.mjs --admin` e `node check.mjs --hud`.

- [x] Comparar a flor isolada à meia-noite, às 9h e às 18h. Confirmar que esperar alguns segundos mantém o estágio da hora atual.
- [x] Voltar à vista anterior e recuperar os marcadores. Conferir troca de jardim, ano bissexto e 366 flores no primeiro aniversário.
- [x] Editar uma lembrança no painel, abri-la no jardim e verificar a persistência das preferências.
- [x] Conferir o formulário em 320 × 568 px, o bloqueio do painel em celular emulado e o álbum offline.
