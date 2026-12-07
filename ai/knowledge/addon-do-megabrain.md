---
id: addon-do-megabrain
titulo: O addon do Megabrain só aparece para quem administra o projeto, a senha do Movidesk só vive no formulário de entrada, e o texto do chamado é sempre texto puro
status: ativo
criado: 2026-12-07
atualizado: 2026-12-07
touches:
  - src/features/support-ticket/**
  - src/pages/support-ticket/**
  - src/pages/organization/project-addons/**
  - src/app/layouts/side-nav.tsx
  - src/shared/ui/external-text-link.tsx
  - src/shared/lib/https-url.ts
simbolos:
  - SupportTicketAddonGate
  - SupportTicketAddonSettings
  - ProjectSupportTickets
  - SupportTicketSignInForm
  - useSupportTicketSignIn
  - useSupportTicketWorkspace
  - useSupportTicketIntegrationActions
  - useConnectSupportTicketSourceMutation
  - isConnectionLost
  - isIntegrationMissing
  - SUPPORT_TICKET_IMPORT_LIMIT
  - canToggle
  - supportTicketKeys
  - SupportTicketSessionExpired
  - SupportTicketConnectionRequired
  - SupportTicketIntegrationNotFound
  - SupportTicketConnectionNotFound
  - ExternalTextLink
  - isHttpsUrl
relacionados: [telas-de-board, telas-de-card, guard-de-rota, carga-inicial, administracao-da-organizacao]
---

## PARA_QUE_SERVE

- A aba "Addons" das configurações do projeto habilita e desabilita o addon do Megabrain; com ele
  habilitado, quem administra o projeto ganha o atalho "Megabrain" na navegação lateral e a tela
  `/projetos/$projectId/chamados`.
- Na tela, a pessoa entra no Megabrain com o login do Movidesk, atualiza os chamados abertos do
  time e escolhe quais viram cards no board Movidesk - Megabrain (conhecimento
  `chamados-do-megabrain` do Core).

## POR_QUE_EXISTE

- A tela recebe a senha corporativa do Movidesk, que o Momentum não guarda. Ela não pode sobrar no
  navegador: nem no cache de consultas ou de mutations do TanStack Query, nem em armazenamento.
  O formulário fica na mesma origem da entrada do Momentum, cuja senha o navegador pode ter salvo:
  `autoComplete="off"` não impede o preenchimento num campo de senha, e a senha do Momentum
  seguiria para o Megabrain e o Movidesk. Com `autoComplete="new-password"`, o navegador não
  preenche senha salva no campo; ele ainda pode sugerir uma senha forte e oferecer salvar o login e
  a senha digitados para a origem, e salvar fica a critério da pessoa.
- O addon é do administrador do projeto, e o Core responde 403 ao `GET` da integração para quem
  não administra. Por isso o atalho e a tela só perguntam pelo addon depois de
  `canAdministerProject`: perguntar a todos encheria a navegação de 403. O atalho mora no `app`,
  que não conhece URLs de feature nem lê dado de domínio sozinho; a feature entrega a decisão de
  mostrar (`SupportTicketAddonGate`) e o `app` entrega o link. A alternativa descartada foi a
  feature exportar o link pronto, que a faria conhecer a rota.
- A sessão no Megabrain expira e pode ser encerrada por outra entrada da pessoa: o Core responde
  `SupportTicketSessionExpired` ou `SupportTicketConnectionRequired`, nunca 401, para o client não
  tentar renovar a sessão do Momentum. A tela volta ao formulário de entrada marcando a conexão
  como ausente no cache, sem uma consulta a mais.
- Assunto, responsável e status vêm do Movidesk, escritos por terceiros, e o endereço do chamado
  também: um `javascript:` ou um HTML no assunto não pode virar código na página.

## INVARIANTES

- INV-1: A senha do Movidesk só existe no estado do React Hook Form de `useSupportTicketSignIn` e
  no corpo do `PUT /api/v1/support-ticket-connections/me`: não vai para o cache de consultas,
  store, `localStorage`, `sessionStorage` nem log.
- INV-2: A mutation de entrada (`useConnectSupportTicketSourceMutation`) tem `gcTime: 0` e é
  zerada (`reset`) ao fim de toda tentativa, com sucesso ou erro; o formulário volta vazio depois
  da entrada aceita, e a senha volta vazia depois da recusada.
- INV-3: O campo "Senha" tem `type="password"` e `autoComplete="new-password"`; o "Login do
  Movidesk" tem `autoComplete="off"` e o nome `login`, diferente do `email` da entrada do Momentum.
- INV-4: O atalho "Megabrain" da navegação lateral só aparece pelo `SupportTicketAddonGate`, para
  quem `canAdministerProject` aceita e com o addon habilitado; a consulta da integração só roda
  depois de `canAdministerProject` aceitar, no atalho, na aba "Addons" e na tela dos chamados.
- INV-5: `SupportTicketIntegrationNotFound` e `SupportTicketConnectionNotFound` viram `null` no
  service (addon desabilitado, pessoa sem conexão); qualquer outro erro chega à tela.
- INV-6: `SupportTicketSessionExpired` e `SupportTicketConnectionRequired` em atualizar ou criar
  cards põem `null` na conexão do cache (`isConnectionLost`), e a tela mostra o formulário de
  entrada.
- INV-7: Assunto, responsável, status, urgência e número do chamado aparecem como texto do React,
  nunca por `MarkdownContent` nem `dangerouslySetInnerHTML`; a descrição do chamado não aparece na
  tela.
- INV-8: O número do chamado só é link pelo `ExternalTextLink`: endereço `https:` (`isHttpsUrl`),
  em outra aba, com `rel="noopener noreferrer"`; sem endereço `https:`, só o número.
- INV-9: A caixa de escolher do chamado que já tem card fica desabilitada, e a escolha mandada ao
  Core só leva números de chamados sem card (`keepSelectable`).
- INV-10: Desabilitar o addon só chama a API pelo `onConfirm` do `ConfirmButton` "Desabilitar", que
  diz que os chamados atualizados saem e que o board e os cards criados continuam.
- INV-11: Habilitar o addon e criar cards, com sucesso ou erro, invalidam o cache inteiro: os dois
  mexem no board e nos cards de outras features.
- INV-12: Atualizar e entrar usam o prazo de 60 s do service (o Core espera o Megabrain); as
  outras chamadas, o de 15 s do client.
- INV-13: A escolha não passa de `SUPPORT_TICKET_IMPORT_LIMIT` (50, o máximo que o Core cria de uma
  vez): com 50 escolhidos, as caixas dos outros chamados ficam desabilitadas, `toggleSelection` não
  acrescenta, e "Até 50 chamados por vez." aparece ao lado de "Criar cards".
- INV-14: `SupportTicketIntegrationNotFound` ao atualizar invalida a consulta da integração do
  projeto (`isIntegrationMissing`), e a tela e o atalho voltam ao estado de addon desabilitado.

## LIMITACOES

- A lista guardada é da pessoa: dois administradores do mesmo projeto veem cada um a sua, e a
  chave do cache (`supportTicketKeys.list(projectId)`) não leva a pessoa porque o cache é limpo ao
  sair da sessão.
- O papel e o addon são os do cache: quem perde a administração do projeto, ou o addon desabilitado
  por outra pessoa, continua vendo o atalho até a próxima consulta, e o Core recusa. Só a recusa de
  "Atualizar chamados" com `SupportTicketIntegrationNotFound` (INV-14) e o fim de "Criar cards",
  que invalida o cache inteiro (INV-11), perguntam de novo pelo addon na hora.
- O navegador ainda pode oferecer salvar o login e a senha do Movidesk para a origem do Momentum;
  `autoComplete` não desliga essa oferta, e aceitá-la é escolha da pessoa.
- O service e as consultas da feature entram na carga inicial, porque o atalho da navegação
  lateral os importa: cerca de 5 kB a mais no chunk de entrada (342,8 kB na build de 2026-12-07).
  O formulário, o Zod e o React Hook Form da tela continuam no chunk dela.
- A escolha de chamados não sobrevive a recarregar a página, a sair da tela nem à volta ao
  formulário de entrada por conexão perdida: a tabela sai da tela junto com o estado dela.
- O aviso de espera (429 do Core) diz o tempo, mas o botão não fica travado até lá.

## OBJETIVOS

- Nenhuma senha do Movidesk sobrando no navegador depois da tentativa de entrada.
- Nenhum texto do chamado executado como HTML ou script.

## NAO_OBJETIVOS

- Atualização automática dos chamados: só o botão "Atualizar chamados" chama o Megabrain.
- Mostrar a descrição do chamado: ela vai para o card criado, pelo Core.
- Substituir a validação de acesso do Core: quem não administra recebe 403 de lá.

## VERIFICACAO

- `npx vitest run src/features/support-ticket src/shared/ui/external-text-link.test.tsx
  src/shared/lib/https-url.test.ts`
- `use-support-ticket-sign-in.test.ts` cobre a senha apagada na recusa, o formulário vazio na
  entrada e o cache de mutations vazio depois da chamada (INV-1, INV-2).
- `project-support-tickets.test.tsx` cobre o `autocomplete`, o aviso de quem não administra, o
  assunto com HTML mostrado como texto, o link do chamado, a volta ao formulário e o limite da
  escolha (INV-3, INV-4, INV-6 a INV-9, INV-13); `support-ticket-addon-gate.test.tsx`, o atalho,
  esperando a consulta da integração terminar (INV-4); `support-ticket-addon-settings.test.tsx`, a
  confirmação (INV-10); `support-ticket-selection.test.ts`, o limite (INV-13).
- `support-ticket.service.test.ts` cobre os 404 que viram `null` e o prazo de 60 s (INV-5,
  INV-12); `use-support-ticket-workspace.test.ts` e `use-support-ticket-integration-actions.test.ts`,
  as invalidações e o limite da escolha (INV-6, INV-11, INV-13, INV-14).
- `rg -n "dangerouslySetInnerHTML|MarkdownContent" src/features/support-ticket` não devolve nada
  (INV-7).
