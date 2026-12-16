# Nosso jardim

Protótipo de um presente de primeiro aniversário de namoro, feito com Three.js, Vite e IndexedDB.

## Como experimentar

Use Node 22.23 ou compatível. Execute `npm ci`, `npm run build` e `npm run preview`. Abra [o jardim](http://localhost:4173/) ou [o comparador](http://localhost:4173/?v=1). O comparador aceita 1, 2, 3, setas e R para repetir o crescimento. Para editar o código, use `npm run dev`. O service worker é gerado no build.

- Arraste para os lados e use + ou − para aproximar ou afastar.
- Toque na câmera sobre uma tulipa. Em locais densos alguns marcadores ficam ocultos para evitar sobreposição. O álbum dá acesso a todas as datas com lembranças.
- Em Álbum, escolha Adicionar lembrança. Escolha um dia, uma ou mais fotos e um bilhete. Salvar novamente para a mesma data adiciona fotos e atualiza o texto. Ocultar exemplos remove as ilustrações da navegação.
- As setas do calendário voltam e avançam um dia. Toque na data para ir diretamente a outro dia ou voltar a hoje. O álbum continua completo ao visitar o passado.

## Escopo e limites

O dia inicial é 19/12/2025, com uma flor já aberta. A data segue America/Sao_Paulo. O primeiro aniversário corresponde à flor 366. As posições são reproduzíveis, com 760 lugares antes de se repetirem. Para muitos anos será preciso ampliar o terreno. A geometria é agrupada em terreno, flores e broto. A cena só renderiza durante crescimento ou interação. É necessário WebGL 2.

No modo local, as fotos ficam na origem do navegador. Mudar de porta, aparelho ou navegador não transfere as fotos. Limpar os dados do site pode apagá-las. Mantenha os originais.

## Verificação

O modo local usa somente o IndexedDB do navegador. O build privado do Sites usa a identidade autenticada do proprietário e armazena bilhetes e fotos no R2 por conta, jardim e dia. Não há importação automática de fotos do localhost. Para sincronizar, entre com a mesma conta nos dois aparelhos e reabra o álbum. É preciso estar online para ler e salvar na versão privada. A leitura de novidades e o jardim escolhido continuam locais.

Para testar o pacote privado, execute `npm install --prefix qa/runtime miniflare@4.20260730.0`, `node stage-private.mjs`, `npm --prefix qa/site-privado run build` e `node check-private.mjs` após instalar as dependências da raiz. O emulador usa identidades sintéticas em loopback. O Worker depende da autenticação do Sites para fornecer a identidade. Não o exponha diretamente aceitando cabeçalhos de identidade do cliente.

Com o preview na porta 4173 e Chrome instalado, rode `node check.mjs`. O teste usa um perfil temporário, imagens locais de teste e capturas em qa/. Verifica as telas, uma lembrança com duas imagens, persistência offline e o aniversário simulado. A instalação física do PWA e o desempenho em celulares reais ficam para a próxima etapa.
