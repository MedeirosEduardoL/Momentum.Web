# Addon do Megabrain

A aba "Addons" do projeto, o atalho "Megabrain" da navegação lateral e a tela
`/projetos/$projectId/chamados`, onde quem administra o projeto traz os chamados abertos do time no
Movidesk, pelo Megabrain, e escolhe quais viram cards. O contrato e as regras do Core estão em
`../Momentum.Core/ai/memory/incremental/megabrain.md` e no conhecimento `chamados-do-megabrain` de
lá; o que não pode quebrar aqui, no conhecimento `addon-do-megabrain`.

## Onde mora cada parte

| Parte | Onde |
| --- | --- |
| Tipos, service, chaves, consultas, mutations, hooks e telas | feature `support-ticket` |
| A aba "Addons" | `pages/organization/project-addons`, rota em `organization.routes.tsx` |
| A tela dos chamados | `pages/support-ticket/project-support-tickets`, rota em `support-ticket.routes.tsx`, na área `member` |
| O atalho "Megabrain" | `app/layouts/side-nav.tsx`, depois de "Boards", dentro do `SupportTicketAddonGate` |
| O link do chamado | `ExternalTextLink` e `isHttpsUrl`, em `shared/`, porque o card também usa |
| O critério "Origem" do board e a linha "Chamado" do card | features `board` e `card` (`board.md`, `cards.md`) |

- A feature não conhece URL: a página entrega o link da aba Addons (`renderAddonsLink`), o link do
  card no board do addon (`renderCardLink`, com `?board=<boardId>&card=<cardId>`) e o que fazer na
  ação "Abrir board" do aviso (`onOpenBoard`). O atalho da navegação também é do `app`; a feature
  só diz se ele aparece.

## Fluxos

- **Habilitar e desabilitar.** "Habilitar" chama o `PUT` da integração, que cria o board
  Movidesk - Megabrain se ele não existe; o aviso diz isso. "Desabilitar" pede confirmação
  ("Os chamados atualizados saem do Momentum. O board Movidesk - Megabrain e os cards criados
  continuam.").
- **Tela.** Quem não administra o projeto vê só o aviso. Com o addon desabilitado, o estado vazio
  leva à aba Addons. Com o addon habilitado e sem conexão, o formulário "Entrar no Megabrain"; com
  conexão, a linha "Conectado ao Megabrain como …", até quando, e "Sair do Megabrain", a barra
  (Atualizar chamados, a hora da última atualização e "Criar cards (N)" quando há escolha), a
  nota de quantas pessoas do time têm conta no Megabrain e a tabela, em que Status, Urgência e
  Aberto em somem abaixo de `xl`.
- **Entrar.** A senha vai só no `PUT /support-ticket-connections/me`. A mutation tem `gcTime: 0` e
  é zerada no fim da tentativa, para a senha não ficar no cache de mutations; na recusa, só a
  senha é apagada. A recusa com `property` (`login` ou `password`) vai para o campo, pelo
  `applyApiErrors`; a sem `property` aparece num aviso fixo, com o tempo de espera do 429. Senha só
  de espaços é recusada no formulário com "Informe a senha.", mas a senha vai sem aparar.
- **Preenchimento do navegador.** A senha tem `autoComplete="new-password"`, para o navegador não
  pôr nela a senha do Momentum salva para a mesma origem; `autoComplete="off"` não bastava. O
  navegador ainda pode oferecer salvar o login e a senha do Movidesk.
- **Atualizar** grava a lista devolvida direto no cache da lista, sem nova leitura. Recusado com
  `SupportTicketIntegrationNotFound` (outra pessoa desabilitou o addon), invalida a consulta da
  integração do projeto: a tela e o atalho voltam ao estado de addon desabilitado. **Criar cards**
  manda os números escolhidos que ainda não têm card, limpa a escolha, avisa "N cards criados no
  board Movidesk - Megabrain." (e quantos já tinham card) com a ação "Abrir board", e invalida o
  cache inteiro, porque mexe no board e nos cards.
- **Limite da escolha.** O Core cria no máximo 50 cards por pedido (`SUPPORT_TICKET_IMPORT_LIMIT`,
  em `model/lib`): com 50 escolhidos, as caixas dos outros chamados ficam desabilitadas e "Até 50
  chamados por vez." aparece ao lado de "Criar cards". Falha ao criar que não seja conexão perdida
  mantém a escolha, para tentar de novo.
- **Conexão perdida.** `SupportTicketSessionExpired` e `SupportTicketConnectionRequired`, ao
  atualizar ou criar cards, viram toast e põem `null` na conexão do cache: a tela volta ao
  formulário de entrada sem nova consulta. A escolha feita se perde: a tabela sai da tela junto com
  o estado dela.

## Contrato, onde é traiçoeiro

- **404 que não é erro.** `SupportTicketIntegrationNotFound` (addon desabilitado) e
  `SupportTicketConnectionNotFound` (pessoa sem conexão) viram `null` no service, e a tela decide
  pelo `null`.
- **O `GET` da integração dá 403 a quem não administra.** Por isso o atalho, a aba e a tela só o
  pedem depois de `canAdministerProject`; senão a navegação lateral de todo membro faria um 403
  por projeto aberto.
- **Atualizar e entrar esperam o Megabrain**, que pode levar mais que os 15 s do client: as duas
  chamadas usam 60 s.
- **Nenhum erro do addon é 401.** O 401 faria o client renovar a sessão do Momentum; o Core usa
  409, 412, 422, 424 e 429 para o Megabrain, e a tela mostra a mensagem dele (com o tempo de
  espera no 429). Só `SupportTicketSessionExpired`, `SupportTicketConnectionRequired` e, ao
  atualizar, `SupportTicketIntegrationNotFound` mudam a tela; o fim de "Criar cards" também, pela
  invalidação do cache inteiro, que pergunta de novo pelo addon.
- **A lista é da pessoa.** Dois administradores do mesmo projeto veem cada um a lista que
  atualizou. O status, a urgência e o rótulo deles vêm prontos do Core (`statusLabel`,
  `priorityLabel`); a tela não traduz.
- **`toastApiError` passou a dizer o tempo de espera** (`describeApiFailure`), para o 429 e o 424
  do Megabrain; vale para todo toast de erro do app.

## Armadilhas de teste

- `resetField` do React Hook Form não faz nada em campo não registrado: num `renderHook` sem
  inputs, a senha não seria apagada. O hook usa `setValue("password", "")`, que vale nos dois.
- Com `gcTime: 0`, a mutation sai do cache no tick seguinte, não na hora: o teste espera com
  `waitFor`.
- A consulta da integração chama o service já no render, e o resultado chega ao React depois: esperar
  o mock ser chamado não espera o `null`. O teste do atalho desabilitado lê o `status` da mesma
  consulta por um observador com `enabled: false` e só então confere que o link não está lá.
- O `ProjectContent` lê os projetos pelo módulo interno da feature `project`: mockar só o
  `useListProjects` do `index.ts` não o alcança. O teste da tela mocka o client
  (`/api/v1/projects`) e o service do addon.
- O nome acessível do link externo junta o número e "(abre em outra aba)" com um espaço só se o
  espaço estiver fora do `span` escondido.
