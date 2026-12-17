# Da flor inaugural ao segundo jardim

Decisões de 17/12/2026 · [Glossário](../CONTEXT.md) · [Ensaio local](http://localhost:4173/?ensaio=1)

## Da introdução à primeira lembrança

A abertura **Encontro** acompanha a trilha durante as três primeiras frases e contorna o canteiro na quarta. O painel local permite editar as frases. O movimento da câmera é fixo.

Ao tocar em **Vamos ver do início?**, a câmera gira até ficar de frente para a tulipa branca. A tulipa vermelha que cruzava o enquadramento se recolhe primeiro. As outras vizinhas, em um raio de três unidades, voltam ao chão da mais distante à mais próxima. O movimento dura 1,6 segundo. As flores fora desse raio somem de imediato.

A frase dá lugar a **19 de dezembro de 2025** em 1,05 segundo. A data mantém a fonte e a altura da frase. A luz atrás do texto diminui durante o giro até desaparecer sobre o céu.

Com a câmera fixa, a brisa continua. Os círculos sobre a tulipa convidam ao toque. Depois de seis segundos sem interação, surge **Toque na primeira flor**. A Polaroid abre sobre o mesmo enquadramento e usa a ilustração de exemplo quando falta a foto do primeiro dia. Se a pessoa fechar a foto, **Continuar nossa história** permanece disponível.

## Do primeiro dia ao pôr do sol

O toque em **Continuar nossa história** inicia uma sequência de 20 segundos. Nos primeiros 2,6 segundos, a câmera recua, a brisa diminui e a data permanece no primeiro dia. O calendário avança com o nascimento das flores. Os últimos 2,6 segundos mostram a abertura da tulipa dourada, a 366ª flor, em **19 de dezembro de 2026**.

Na primeira exibição, a passagem do ano ocorre sem controles. **Repetir** e **Ver do início** pelo menu permitem pausar, retomar ou pular. Reiniciar a primeira visita pelo ensaio reproduz a experiência inicial.

| Tempo após a abertura da flor de aniversário | O que acontece |
| --- | --- |
| Imediatamente | Os mesmos círculos da flor inaugural indicam que tocar na tulipa abre a carta. |
| 3,5 segundos | Aparecem **Repetir** e **Explorar jardim**. |
| 6 segundos sem toque | Aparece **Toque na flor**. Tocar antes cancela a dica. |

Com movimento reduzido, a câmera muda de posição diretamente, os círculos ficam estáticos e a continuação leva à cena final, sem a opção de repetir o timelapse.

## A carta do Herbário

O toque na dourada abre uma folha levemente inclinada com uma tulipa ilustrada no canto. O texto original da carta permanece em Caveat. Em telas baixas, role a folha para ler até o fim. **Ver fotos** aparece quando há fotos do encerramento. Fechar a Polaroid retorna à carta. Fechar a carta preserva a cena.

Entre os três protótipos, a versão integrada usa a carta e o giro do **Herbário**. Do **Livro**, aproveita apenas as três frases de transição. O comparador temporário dos finais foi removido. O comparador de vistas em `/?v=1` continua disponível.

## Da carta ao segundo jardim

**Continuar** inicia a passagem. A câmera acompanha a tulipa dourada. Cada frase permanece na tela até o próximo toque. O tempo abaixo indica quando a pessoa pode avançar, com movimento normal.

| Frase na cena 3D | Movimento ou pausa para leitura |
| --- | --- |
| Assim ficou o nosso primeiro jardim. | A câmera começa a contornar a tulipa por 3,1 s. |
| Deixamos uma página em branco. | O giro continua por 2,3 s e para antes do clarão. |
| Aqui começa o nosso segundo jardim. | Em 4,1 s, a luz encobre a troca de cenário e a câmera se aproxima da dourada no novo jardim. |
| Todos os dias, uma nova flor vai nascer aqui. | A câmera permanece na flor com a brisa. Leitura de 2,52 s. |
| Volte quando quiser para acompanhar cada brotinho crescer e se abrir. | O enquadramento se mantém. Após 3,08 s, aparece **Ver o 2º jardim**. |

Nas quatro primeiras frases, aguarde **Toque para continuar** e toque em qualquer ponto da cena. **Pular** nas três primeiras leva à explicação sobre o crescimento diário. **Esc** durante a leitura retorna à carta. A passagem mantém o jardim anterior disponível até a confirmação.

**Ver o 2º jardim** inicia um recuo de 2,3 s. A câmera termina na visão geral padrão, com o mesmo enquadramento do primeiro jardim para a orientação da tela e o zoom restaurado. O título, o contador e os controles (HUD) ficam ocultos durante o recuo. Depois de desenhar a posição final, o aplicativo revela a interface inteira em conjunto, com um fade de 1,2 s.

Com movimento reduzido, as frases continuam aguardando o toque. A câmera vai direto aos enquadramentos e a interface aparece sem o fade prolongado. A passagem 3D é específica do primeiro para o segundo jardim. Aniversários posteriores mantêm a apresentação de boas-vindas.

## Como conferir

Com o [preview local](../README.md) na porta 4173, execute `node check.mjs --presentation --replay`. No celular e no desktop, confira se a tulipa se move com a brisa enquanto o chão fica imóvel. Espere as duas dicas, abra a carta e repita a apresentação para conferir os controles.

Em **Continuar**, espere alguns segundos depois de cada convite e confirme que o texto fica parado. Teste **Pular**, **Esc** e a entrada completa. No aniversário, confira **1 flor • 2º jardim**. As capturas locais em `qa/` incluem `carta-mobile.png`, `passagem-0.png` a `passagem-2.png`, `recuo-jardim.png`, `segundo-fade.png` e `segundo-hud.png`.

`openings.js` controla a abertura. Em `garden.js`, `beginCrossing` prepara a segunda cena e `overview` define a posição final compartilhada com a exploração. Em `visit.js`, `crossGarden` coordena os toques e `introduceGarden` revela a HUD. A carta fica em `openLetter` em `main.js`. Os estilos ficam em `style.css`.
