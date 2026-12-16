# 08: Avisos entre aparelhos

**What to build:** Depois da publicação privada, receber um aviso no celular e abrir a lembrança certa em outro aparelho.

**Blocked by:** 07 e publicação privada com sincronização entre aparelhos

**Status:** ready-for-agent

- [ ] Pré-requisito externo para iniciar a integração entre aparelhos — ambiente publicado com acesso privado e sincronização de lembranças.
- [ ] Solicitar permissão por ação explícita. Sem permissão, preservar as novidades no álbum.
- [ ] Publicar várias fotos de uma vez no aparelho do autor gera um único aviso no celular autorizado, sem foto ou bilhete na tela bloqueada.
- [ ] O toque leva ao jardim e à data corretos. Uma repetição do envio não duplica avisos. Validar em dois aparelhos físicos.

## Andamento

O projeto privado usa o Sites e o R2. O teste em `check-private.mjs` verifica duas sessões da mesma conta, uma conta diferente e acesso sem autenticação. A integração de notificações depende da validação do ambiente privado publicado. Ainda é necessário testar em dois aparelhos reais.
