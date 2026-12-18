# Nosso jardim

Protótipo de um presente de primeiro aniversário de namoro, feito com Three.js, Vite e IndexedDB.

## Publicar na Vercel para duas pessoas

1. Importe o repositório atualizado na Vercel como Vite, na raiz. Mantenha o comando definido em `vercel.json`. Ele seleciona o modo compartilhado.
2. Em Storage, crie um Vercel Blob **Private** exclusivo para o jardim e conecte ao projeto em Production. Confira se aparece `BLOB_STORE_ID`. Na Vercel, o SDK usa automaticamente a credencial temporária OIDC. Não é preciso cadastrar um token manualmente.
3. Faça um novo deploy de produção após conectar o Blob. Abram a mesma URL nos dois aparelhos e testem com uma foto de exemplo.

**Acesso público, sem conta nem senha.** Qualquer pessoa com o endereço pode ler fotos e bilhetes, adicionar fotos e alterar bilhetes. O Blob privado impede leitura direta do armazenamento, mas a API do site é pública. O cabeçalho de não indexação é apenas uma orientação para buscadores. Não conecte previews ao armazenamento de produção.

O álbum atualiza ao abrir, voltar à janela ou reabrir o Álbum. É preciso estar online. Fotos grandes podem ser redimensionadas e convertidas para caber em 4 MB por envio. Guarde os originais. As fotos já salvas no navegador precisam ser adicionadas novamente.

Na Vercel, abra `/admin` no celular ou computador. Qualquer pessoa com o endereço pode editar o álbum, os textos, a música (até 4 MB) e as cores sem senha. As configurações ficam no Blob e aparecem ao reabrir o jardim. As preferências do localhost não são importadas.

Para testar a integração sem credenciais, rode `npm run build -- --mode shared --outDir qa/shared` e `node check.mjs --shared`. O teste usa dois perfis do Chrome e simula o armazenamento em memória.

## Notificações no app instalado

Abra o jardim pelo ícone instalado, toque em **Ativar notificações** na tela de espera ou em **Menu** e permita os avisos no aparelho. No iPhone ou iPad, use iOS/iPadOS 16.4 ou posterior e adicione o site à Tela de Início. Para parar de receber avisos, use **Desativar notificações** no mesmo aparelho.

Cada envio com fotos ou o primeiro bilhete de uma data gera um aviso para todos os aparelhos inscritos, inclusive o de quem salvou. Editar o texto existente não dispara outro aviso. O aviso abre o álbum e não inclui fotos nem textos pessoais. A entrega depende do serviço de push e das permissões do sistema.

O servidor cria as chaves VAPID automaticamente no Blob privado em `push/registry.json`. Esse arquivo também guarda até 64 inscrições. Não o publique nem o apague. O navegador recebe somente a chave pública e reconfirma a inscrição ao abrir o app. O servidor remove inscrições expiradas e não disponibiliza uma rota pública para disparar mensagens arbitrárias.

Para adicionar um evento, registre o nome e a função que monta `{title,body,url}` em `events` no arquivo `push-service.js`. Use uma URL relativa do próprio jardim. No código de servidor, importe `notify` de `notifications-server.js` e chame `notify('nome.do.evento', dados)` depois que a operação for confirmada. O envio acontece em segundo plano. O exemplo `memory.added` recebe `{year,i,revision}` pela função injetada em `api/memories.js`.

Com o preview local ativo, `node check.mjs --push` simula a chegada de um aviso no service worker do Chrome. O teste `--shared` usa inscrições e armazenamento simulados, gera uma requisição Web Push criptografada e verifica o destino, a desativação e a remoção de inscrições expiradas.

## Como experimentar

Use Node 22.23 ou compatível. Execute `npm ci`, `npm run build` e `npm run preview`. Abra [o jardim](http://localhost:4173/) ou [o comparador](http://localhost:4173/?v=1). O comparador aceita 1, 2, 3, setas e R para repetir o crescimento. Para editar o código, use `npm run dev`. O service worker é gerado no build.

Para simular a primeira visita, abra o [ensaio do aniversário](http://localhost:4173/?ensaio=1). Veja o [roteiro da apresentação](docs/apresentacao.md) para conferir a brisa, a câmera e os controles das repetições.

Ao pôr do sol, toque na tulipa dourada para ler a carta. **Continuar** inicia a passagem em 3D para o segundo jardim. Cada frase aguarda um toque. A primeira apresentação segue sem atalhos até o segundo jardim. Ao rever a história pelo menu, **Pular** permite avançar. Ao escolher **Ver o 2º jardim**, a câmera recua até a visão geral e os controles aparecem gradualmente.

- Arraste para os lados e use + ou − para aproximar ou afastar.
- Toque na câmera sobre uma tulipa. Em locais densos alguns marcadores ficam ocultos para evitar sobreposição. O álbum dá acesso a todas as datas com lembranças.
- Em Álbum, escolha Adicionar lembrança. Escolha um dia e guarde um bilhete, uma ou mais fotos, ou os dois juntos. Sem foto, aparece apenas o bilhete amarelo. Com foto e texto, o bilhete fica em papel quadriculado junto à Polaroid. Sem texto, aparece só a Polaroid. Salvar novamente para a mesma data adiciona fotos e atualiza o texto. Ocultar exemplos remove as ilustrações da navegação.
- As setas do calendário voltam e avançam um dia. Toque na data para abrir o calendário. Toque no mês para escolher outro mês. O botão de menu reúne a navegação, a lembrança do dia selecionado e a reprodução da história quando disponível. O álbum continua completo ao visitar o passado.
- Toque no nome do jardim no canto superior esquerdo para trocar de ano. A abertura de cada jardim continua respeitando a data de aniversário.
- Em Ver flor do dia, a câmera mostra apenas a flor da data selecionada no lugar onde nasceu, com o mesmo crescimento do jardim. Voltar ao jardim ou Esc recupera a vista anterior.

## Edição local

No computador com mouse ou trackpad, abra [o painel local](http://localhost:4173/admin). A rota não aparece nos menus e não exige senha. O filtro de dispositivo é apenas uma restrição de interface.

O painel usa o mesmo álbum do jardim. Permite adicionar fotos, revisar bilhetes, editar os textos da apresentação, da tela de espera até a entrada no próximo jardim, incluindo a carta, escolher um arquivo de áudio e definir uma cor para as pétalas de cada jardim disponível. As flores especiais branca e dourada são preservadas. Salve as alterações e reabra o jardim para aplicá-las. O toque em **Clique para começar** inicia a trilha. O botão de música pausa ou retoma a reprodução. Para rever a abertura, use Ensaiar apresentação salva.

Use o mesmo navegador, endereço e porta. Antes da estreia, [abra o jardim em preparação](http://localhost:4173/?ensaio=preparar). As preferências ficam no IndexedDB local e não são enviadas ao site privado.

## Escopo e limites

O dia inicial é 19/12/2025, com uma flor já aberta. A data segue America/Sao_Paulo. O primeiro aniversário corresponde à flor 366. As posições são reproduzíveis, com 760 lugares antes de se repetirem. Para muitos anos será preciso ampliar o terreno. A geometria é agrupada em terreno, flores e broto. A brisa mantém a cena em movimento durante a introdução e a primeira lembrança. É necessário WebGL 2.

No modo local, as fotos ficam na origem do navegador. Mudar de porta, aparelho ou navegador não transfere as fotos. Limpar os dados do site pode apagá-las. Mantenha os originais.

## Verificação

O modo local usa somente o IndexedDB do navegador. O build privado do Sites usa a identidade autenticada do proprietário e armazena bilhetes e fotos no R2 por conta, jardim e dia. Não há importação automática de fotos do localhost. Para sincronizar, entre com a mesma conta nos dois aparelhos e reabra o álbum. É preciso estar online para ler e salvar na versão privada. A leitura de novidades e o jardim escolhido continuam locais.

Para testar o pacote privado, execute `npm install --prefix qa/runtime miniflare@4.20260730.0`, `node stage-private.mjs`, `npm --prefix qa/site-privado run build` e `node check-private.mjs` após instalar as dependências da raiz. O emulador usa identidades sintéticas em loopback. O Worker depende da autenticação do Sites para fornecer a identidade. Não o exponha diretamente aceitando cabeçalhos de identidade do cliente.

Com o preview na porta 4173 e Chrome instalado, rode `node check.mjs`. O teste usa um perfil temporário, imagens locais de teste e capturas em qa/. Verifica as telas, uma lembrança com duas imagens, persistência offline e o aniversário simulado. A instalação física do PWA e o desempenho em celulares reais ficam para a próxima etapa.
