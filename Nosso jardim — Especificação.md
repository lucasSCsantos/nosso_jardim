---
title: Nosso jardim — Especificação
data: 2026-12-16
versao: "0.1"
status: em revisão
tags:
  - nosso-jardim
  - especificacao
---

# Nosso jardim — Especificação

Presente de primeiro aniversário de namoro. Cada dia juntos ganha uma flor. Algumas guardam fotos e um bilhete. No aniversário, ela pode rever o ano florescer, ler uma carta e abrir o jardim do próximo ano.

**Referência** · [[Projetos/Nosso jardim/Detalhes|Detalhes originais]]  
**Plataformas** · Navegador no celular e no computador, com instalação como PWA. Interface em português do Brasil.

> [!important] Antes de entregar
> O protótipo salva fotos e textos no navegador em que foram adicionados. Abrir o mesmo endereço em outro aparelho não transfere o conteúdo. O teste decisivo é cadastrar uma memória no computador e conseguir abri-la no celular dela com acesso privado.

## 1. Experiência do aniversário

1. Ela entra no jardim e vê flores variadas, com predominância de tulipas. O cenário lembra um canteiro ilustrado, com um caminho entre as plantas. A tela mostra a data e a quantidade de flores do jardim em exibição.
2. Ao tocar em **Vamos ver do início?**, ela vê a tulipa vermelha se recolher primeiro, deixando livre a tulipa branca. O toque na branca abre a primeira Polaroid. **Continuar nossa história** inicia o crescimento do jardim na ordem dos dias.
3. A câmera termina o passeio diante da tulipa dourada, a 366ª flor. A animação para e espera o toque dela.
4. Ao tocar na tulipa, ela lê a carta de um ano. Fechar a carta mantém o jardim atual e permite reler a mensagem. **Continuar** inicia a [passagem em 3D](docs/apresentacao.md).
5. Cada toque avança uma frase. A câmera contorna a tulipa e permanece nela enquanto a apresentação explica que uma nova flor nascerá a cada dia.
6. **Ver o 2º jardim** faz a câmera recuar até a visão geral. Só então os controles aparecem gradualmente. O novo jardim começa com a tulipa dourada. O seletor de anos permite voltar ao primeiro jardim e revisitar as fotos.

Antes do aniversário, a reprodução termina no dia atual. A carta e o próximo jardim permanecem indisponíveis. Depois do aniversário, a reprodução do primeiro ano continua terminando na tulipa de um ano.

## 2. Calendário e crescimento

**Premissas a confirmar** · Início em 19/12/2025. Primeiro aniversário em 19/12/2026. A virada do dia segue o horário de São Paulo, inclusive quando o aparelho estiver em outro fuso.

| Data | Primeiro jardim | Segundo jardim |
| --- | --- | --- |
| 19/12/2025 | Uma flor inaugural | Indisponível |
| 16/12/2026 | 363 flores | Indisponível |
| 18/12/2026 | 365 flores | Indisponível |
| 19/12/2026 | 366 flores, incluindo a tulipa de aniversário | Uma tulipa ao abrir o jardim |
| 20/12/2026 | Continua com 366 flores | Tulipa de aniversário e a flor do dia |

**Regra proposta para a transição** · Cada data representa uma única flor. A do aniversário encerra um jardim e inaugura o seguinte. Os dois exibem a mesma carta e as mesmas fotos. A contagem total do relacionamento considera cada data uma vez. Os limites anuais seguem o calendário, incluindo 29 de fevereiro quando houver.

- **Hoje** — à meia-noite aparece um broto. A cada hora cheia ele avança um estágio até florescer por completo às 23h. Ao abrir o site às 15h, ela vê diretamente o estágio das 15h. Não é necessário manter o aplicativo aberto.
- **Histórico** — voltar um dia remove a flor mais recente da cena. Avançar um dia passado exibe a flor já aberta, sem animação de crescimento. Voltar para hoje restaura o estágio da hora atual.
- **Aniversário** — proposta de exceção para que a surpresa esteja pronta desde a primeira visita. A tulipa especial já aparece aberta à meia-noite. A floração animada fica reservada para o final de **Ver do início**.
- **Dias sem visita** — as flores aparecem mesmo se ninguém abriu o aplicativo. Adiar a abertura do segundo jardim preserva os dias transcorridos desde o aniversário.
- **Datas futuras** — ficam bloqueadas na visualização dela. O autor pode preparar a carta com antecedência e conferir uma prévia privada.

## 3. Exploração e lembranças

### Tocar em uma flor

- Arrastar movimenta a câmera. Aproximar, afastar e restaurar a vista funcionam por controles visíveis. Arrastar não deve abrir uma lembrança por acidente.
- Uma marca de câmera identifica flores com fotos. Tocar na flor ou na marca amplia a flor e a mantém em destaque ao fundo enquanto a foto aparece em primeiro plano.
- A foto abre como uma **Polaroid** na proporção 88 × 107. A imagem preenche uma janela quadrada com recorte central, sem esticar. A data manuscrita fica na borda inferior. O bilhete manuscrito em papel quadriculado aparece junto à borda inferior e continua legível ao virar a foto. Sem texto, aparece apenas a Polaroid. Sem imagem, aparece apenas o bilhete em papel amarelo. Textos longos têm rolagem própria e mantêm o tamanho da Polaroid. Se houver várias imagens naquele dia, ela pode deslizar ou usar setas para percorrê-las.
- Fechar a Polaroid devolve o enquadramento e o foco anteriores. Tocar em uma flor sem foto destaca a planta e mostra a data, sem abrir um cartão vazio.
- Se a tulipa de aniversário também tiver fotos, a carta abre primeiro e oferece acesso às fotos daquele dia.

### Encontrar outra data

O calendário permite ir a um dia específico, avançar, voltar e retornar a hoje. O álbum lista as lembranças publicadas por data e oferece acesso às que ficarem escondidas entre as plantas. A posição de cada flor permanece estável depois de atualizar a página ou adicionar fotos.

### Reproduzir o crescimento

**Ver do início** reproduz o jardim selecionado. Deve ser possível pausar, continuar, pular para o final e repetir. Pular leva ao mesmo enquadramento final da reprodução completa. Com redução de movimento, oferecer a sequência em etapas sem deslocamentos longos da câmera. A música é opcional e só começa após uma ação da pessoa.

## 4. Adicionar conteúdo depois da entrega

| Pessoa | Ações |
| --- | --- |
| Autor | Escolher uma data, preparar fotos e bilhete, revisar a prévia, publicar, corrigir conteúdo e preparar a carta anual. |
| Destinatária | Explorar, ler, rever, abrir o jardim seguinte e controlar o recebimento de avisos. |

**Fluxo proposto** · O autor escolhe uma data e adiciona uma ou mais fotos. Se já houver uma lembrança, a prévia mostra as fotos existentes e as novas. A publicação só termina quando as imagens e o texto estiverem disponíveis para leitura. Se falhar, manter a versão anterior e permitir nova tentativa.

**Notificações** · Após uma publicação bem-sucedida, avisar a destinatária uma vez por publicação, mesmo que haja várias fotos. Texto sugerido para a tela bloqueada — *Uma nova memória foi adicionada a uma flor.* Ao tocar, abrir o jardim do ano correspondente e a lembrança exata. Rascunhos, falhas e novas tentativas da mesma publicação não geram avisos duplicados.

Solicitar permissão somente quando ela escolher ativar avisos. Se recusar ou se o aparelho não oferecer notificações, marcar as novidades dentro do álbum. A leitura do jardim independe da autorização.

## 5. Arquitetura proposta

| Parte | Responsabilidade |
| --- | --- |
| Three.js | Renderizar apenas o jardim selecionado. Agrupar plantas estáticas e tratar separadamente a flor do dia e a flor selecionada. |
| Calendário | Calcular datas, posição estável, estágio de crescimento e limites anuais sem depender do histórico de visitas. |
| Aplicação web e PWA | Exibir controles, álbum, Polaroid e carta. Manter a interface disponível offline após o primeiro acesso. |
| Serviço privado | Autenticar as duas pessoas, separar permissões de edição e leitura, guardar textos e controlar a liberação da surpresa. |
| Arquivos | Armazenar imagens com acesso restrito, gerar miniaturas para o álbum e carregar a imagem maior ao abrir a lembrança. |
| Avisos | Registrar publicações e leituras, enviar notificações autorizadas e direcionar cada aviso à data correta. |

### Dados essenciais

- **Jardim anual** — número do ano de namoro, primeira data, aniversário de encerramento e registro de abertura.
- **Flor** — identificada pela data no relacionamento. Espécie e posição podem ser calculadas a partir da data. A flor compartilhada entre jardins conserva a mesma identidade.
- **Lembrança** — data da flor, bilhete, fotos em ordem, estado de publicação e momento da última publicação.
- **Carta** — aniversário, texto, data de liberação e estado de publicação. A abertura do próximo jardim não apaga a carta.
- **Aviso** — publicação de origem, destinatária, data de envio e leitura.

### Privacidade, conexão e desempenho

- Publicar por HTTPS. Restringir o acesso às fotos, bilhetes e cartas também pelos endereços diretos dos arquivos. Manter conteúdo futuro fora das respostas enviadas ao aparelho dela até a liberação.
- Definir quais fotos podem ficar disponíveis offline. Quando uma imagem ainda não estiver salva no aparelho, informar que precisa de conexão e permitir tentar novamente. Limpar o conteúdo privado armazenado localmente ao sair da conta.
- Manter cópia dos originais e testar a recuperação antes da entrega. Planejar a transferência das lembranças já cadastradas no protótipo antes de mudar de endereço.
- Validar no celular dela com um ano completo. Se o aparelho não conseguir abrir a cena 3D, deixar álbum, calendário e carta acessíveis em uma tela simples.

## 6. O que existe e o que falta

| Área | Protótipo verificado | Próximo passo |
| --- | --- | --- |
| Jardim | Cena 3D com flores variadas, arraste, zoom e calendário | Separar por ano e calcular crescimento por hora |
| Lembranças | Fotos e bilhete por data no navegador local | Integrar seleção da flor à Polaroid com data manuscrita |
| Experiência | Passeio, vista aérea e diário no comparador | Criar reprodução cronológica, flor inaugural e transição anual |
| Aniversário | Simulação de 366 flores na data prevista | Centralizar a tulipa, revelar a carta e abrir o jardim seguinte |
| PWA | Recarga offline testada no Chrome com duas imagens e um bilhete | Validar instalação e uso no celular físico |
| Compartilhamento | Dados locais em IndexedDB | Implementar acesso privado entre aparelhos e notificações |

**Referência técnica** · [Protótipo local](http://localhost:4173/) e [comparador de vistas](http://localhost:4173/?v=1). Esses links dependem do servidor em execução no computador do projeto. A verificação automatizada atual está em `check.mjs`. O terreno atual reutiliza posições depois de 760 flores.

## 7. Critérios de aceite

### Para a entrega de aniversário

- [ ] Em um aparelho autorizado diferente do usado para cadastrar as fotos, abrir uma lembrança real com duas fotos e o bilhete correto.
- [ ] Confirmar que uma pessoa sem acesso não consegue abrir o conteúdo nem pelo endereço direto de uma foto.
- [ ] Abrir no celular sem exemplos fictícios nem controles do comparador. Conseguir tocar, arrastar e fechar a Polaroid sem perder a posição.
- [ ] Simular 18 e 19 de dezembro. Antes da virada, a carta fica protegida. Depois, o timelapse termina na tulipa de aniversário e permite ler a carta.
- [ ] Abrir o segundo jardim, voltar ao primeiro e reler a carta. Conferir que há uma única lembrança associada à data compartilhada.
- [ ] Instalar e reabrir o PWA no celular físico. Conferir o que continua acessível em modo avião e verificar a retomada da conexão.

### Para o uso contínuo

- [ ] Comparar o broto às 0h, 12h e 23h. Reabrir o aplicativo e obter o mesmo estágio para a mesma hora.
- [ ] Navegar por datas passadas sem repetir a animação de crescimento. Retornar a hoje e reencontrar o estágio atual.
- [ ] Publicar várias fotos em uma data antiga e receber um único aviso que abre a flor correta. Repetir com avisos desativados e verificar o álbum.
- [ ] Simular uma falha de envio. Conferir que a lembrança anterior permanece disponível e que nenhum aviso foi disparado.
- [ ] Reabrir após vários dias de ausência e conferir a quantidade de flores, inclusive na virada de ano de namoro.

## 8. Decisões em aberto

- [ ] Confirmar a data inicial e a contagem inclusiva de 366 flores no primeiro aniversário.
- [ ] Aprovar a tulipa compartilhada pelos dois jardins e a exceção de crescimento no aniversário.
- [x] Usar a tulipa branca na abertura e a dourada no aniversário.
- [ ] Finalizar o texto pessoal da carta.
- [ ] Definir como ela receberá acesso privado e quais fotos ficarão disponíveis sem conexão.
- [ ] Confirmar se os avisos também devem ser enviados quando o autor apenas corrigir um bilhete.

