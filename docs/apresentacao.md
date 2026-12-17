# Da flor inaugural à carta de aniversário

Decisões de 17/12/2026 · [Glossário](../CONTEXT.md) · [Ensaio local](http://localhost:4173/?ensaio=1)

## Da introdução à primeira lembrança

A abertura **Encontro** acompanha a trilha durante as três primeiras frases e contorna o canteiro na quarta. O painel local permite editar as frases. O movimento da câmera é fixo.

Ao tocar em **Vamos ver do início?**, a câmera parte do último enquadramento e gira até ficar de frente para a tulipa branca. Em 1,6 segundo, as flores mais próximas se recolhem até o chão, uma após a outra, de fora para dentro. Só as vizinhas em um raio de três unidades da cena recebem essa animação. As demais somem de imediato. A cena é preparada durante a abertura para evitar uma pausa no toque.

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

## Como conferir

Com o [preview local](../README.md) na porta 4173, execute `node check.mjs --presentation --replay`. No celular e no desktop, confira se a tulipa se move com a brisa enquanto o chão fica imóvel. Espere as duas dicas, abra a carta e repita a apresentação para conferir os controles.

Os movimentos estão em `openings.js` e `garden.js`. A sequência de toques e os tempos ficam em `visit.js`. Os textos e estilos dos controles ficam em `index.html` e `style.css`.
