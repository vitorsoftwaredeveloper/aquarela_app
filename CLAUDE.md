# CLAUDE.md — Aquarela Kids · Front-end (`aquarela_app`)

> Contexto para agentes de IA e devs. Leia antes de codar. Fonte da verdade detalhada: pasta [`docs/`](./docs).

## 0. Modo de resposta

Toda resposta neste repo usa o modo caveman (skill `/caveman`, nível `ultra`) por padrão, sem precisar invocar manualmente a cada comando.

Toda tarefa de UI/front-end neste repo (tela nova, componente, ajuste visual) usa a skill `design-taste-frontend` por padrão, sem precisar invocar manualmente a cada comando — instalada em `.agents/skills`.

---

## 1. O que é o Aquarela Kids

Sistema de gestão para **berçário e hotelzinho infantil** (crianças de 1 a 8 anos). Conecta três públicos:

- **Administração** — cadastros, financeiro (balanço, despesas, inadimplência), relatórios, simulador de preços, gestão de usuários.
- **Professores** — registram a **agenda diária** de cada criança (alimentação, sono, atividades, medicação, intercorrências), veem suas turmas/alunos e planos de aula.
- **Pais/responsáveis** — acompanham a agenda e o histórico do filho e **pagam a mensalidade via PIX** (veem meses pagos × em aberto).

Há também um **simulador público** de mensalidade para interessados (sem login).

> A **criança não é usuário** do sistema — é a entidade acompanhada. Usuários = `admin`, `coordenacao`, `professor`, `responsavel` (+ visitante público do simulador).
>
> **Coordenação** usa a mesma área `/admin` (`RoleGuard role={PAPEIS_GESTAO}`), sem menu/rota de Financeiro e Usuários (`RoleGuard role="admin"` nas páginas, `somenteAdmin` no `AdminShell`). Dashboard troca KPIs financeiros por crianças/turmas/professores/aniversariantes; lista de crianças some com a coluna de inadimplência. Gate de UI: `podeVerFinanceiro(role)` em `src/types/user.ts`. Backend é a autorização real.

## 2. Papel deste repositório

`aquarela_app` é o **front-end web** (Next.js). Consome a API do repositório irmão **`aquarela_serverless`** (backend). Este repo NÃO contém regra de negócio de servidor nem acesso a banco.

- Backend/API: `https://github.com/vitorsoftwaredeveloper/aquarela_serverless`
- Contrato de API e modelo de dados: ver [`docs/03-Backend.md`](./docs/03-Backend.md) e [`docs/04-Banco-de-Dados.md`](./docs/04-Banco-de-Dados.md).

## 3. Stack

| Item | Escolha |
|---|---|
| Framework | Next.js 16.2 (App Router) |
| UI | React 19.2 · TypeScript 5 |
| Estilo | CSS Modules (`*.module.css` co-locado) + tema via `ThemeContext` |
| Auth | `aws-amplify` v6 (AWS Cognito) |
| HTTP | `axios` + `axios-retry` (token JWT injetado por interceptor) |
| Formulários | `react-hook-form` + `yup` (`@hookform/resolvers`) |
| Ícones | `lucide-react` |
| PIX/QR | `qrcode.react` |
| Planilhas | `xlsx` (SheetJS) — exportação de relatórios |
| Estado | Context API (Auth, Theme, Notifications, Responsavel, PageTitle — são só esses 5) |
| Persistência local | `localStorage` (`@/storage/localStorage`) — só preferências/rascunhos, **nunca** dados de saúde |

## 4. Estrutura (App Router) — alvo

```
src/
├─ app/
│  ├─ (public)/        landing · simulador · login
│  ├─ (responsavel)/   guard role=responsavel  (inicio, agenda, historico, financeiro)
│  ├─ (professor)/     guard role=professor     (turmas, agenda, planos-aula)
│  └─ (admin)/         guard role=admin         (dashboard, criancas, turmas, professores, usuarios, financeiro)
├─ components/  # design system (Button, Input, Card, Modal, QRCode…)
├─ features/    # componentes por domínio (agenda, financeiro…)
├─ contexts/    # Auth, Theme, Notifications, Responsavel
├─ services/    # api.ts (axios) + um arquivo por domínio
├─ hooks/  schemas/ (yup)  storage/  types/  styles/ (tokens.css)
```

Detalhes completos: [`docs/02-Frontend.md`](./docs/02-Frontend.md).

## 5. Regras e convenções

- **Auth:** `AuthContext` + Amplify v6. Cada grupo de rota valida o papel (`cognito:groups`) e redireciona. O `idToken` é anexado automaticamente pelo interceptor do `axios`.
- **Splash de sessão:** enquanto o `AuthContext` restaura a sessão, o app cobre a
  tela com `components/Splash` (logo + spinner) — montado em `providers.tsx` via
  `SessionSplash`, com `SessionScript` inline no `<head>` marcando
  `data-session="restoring" | "anon"` em `<html>` antes do paint. Sem isso o
  usuário logado via a landing e era "puxado" para o dashboard um instante
  depois; visitante sem sessão guardada não vê splash nenhum. Detalhes em
  [`docs/02-Frontend.md` §3](./docs/02-Frontend.md).
- **Autorização de dado no front é só UX** — a fonte da verdade é o backend. Ex.: responsável só vê o próprio filho; professor só a própria turma. Nunca confie apenas no front.
- **Nunca faça `return data.data` cru nos services.** Use `unwrapList` para listas e `exigirItem` para itens (`services/unwrap.ts`; falha com a operação no texto quando a resposta vem sem objeto; `unwrapItem` só quando a ausência é esperada) e normalizadores dedicados para objetos compostos (ex.: `normalizarBalanco`). Um payload real fora do formato esperado (`data.resumo` undefined, lista vindo como objeto) derrubava a tela inteira — as fixtures escondiam isso porque tinham o formato perfeito.
- **Server vs Client Components:** páginas de leitura → Server Components; telas com estado/formulário → `"use client"`.
- **Formulários:** sempre `react-hook-form` + schema `yup`. Cadastro de criança é um **stepper** (identificação → responsáveis → saúde → financeiro).
- **Agenda diária (tela mais usada):** preencher em < 2 min. Chips/toggles para valores comuns; salvamento otimista; faixa fixa no topo com **alergias/medicações** da criança — sempre via `cuidadosDe` (`types/crianca.ts`), que lê `saude` da API.
- **Saúde e segurança:** alergias/medicações/intercorrências sempre com destaque (ícone + texto, não só cor).
- **LGPD:** dados sensíveis de crianças. Nada de PII em `localStorage`, logs ou URLs.
- **Design:** seguir tokens/identidade "aquarela" de [`docs/01-Design-UX.md`](./docs/01-Design-UX.md). Skill de design `design-taste-frontend` (taste-skill) está instalada em `.agents/skills` — usar para elevar a qualidade visual.
- **Uma peça por papel — procure antes de criar:**
  - casca das três áreas: `features/shell/AppShell` (cada área passa só os itens de menu);
  - CRUD do admin: `features/admin/useCrud`, `ListState` (`Listagem`), `AcoesDaLinha`, `FormAcoes`, `CredenciaisModal`;
  - ação com erro e "ocupado": `hooks/useAcao`; confirmação: `components/ConfirmarAcao`;
  - cabeçalho com voltar: `components/CabecalhoInterno`; erro/vazio: `components/EstadoDaTela`;
  - datas, moeda, máscaras: `utils/{data,moeda,mascaras}.ts`; campos yup: `schemas/campos.ts`;
  - cadastro de criança (admin e família): `features/cadastroCrianca`; histórico (professor e família): `features/historico`.
- **Estilo de código:** TypeScript estrito, componentes pequenos, tipos de domínio em `types/` alinhados ao contrato da API.

## 6. Pagamento PIX (fluxo no front)

1. `POST /pagamentos` (body `{ mensalidadeId }`) → recebe `pixCopiaECola`, `qrBase64`, `txid`.
2. Exibe QR com `qrcode.react` + botão copiar.
3. Faz polling em `GET /pagamentos/{txid}` a cada 4s até `status === "pago"`
   (`"expirado"` encerra o polling e pede nova cobrança).

> Ambas as rotas já estão deployadas. **Ao sondar a API, use o método correto** —
> um `GET` em `/v1/pagamentos` devolve 404 porque a rota só existe em `POST`, o
> que já gerou um diagnóstico falso de "rota faltando".
>
> O modal trata falha ao gerar a cobrança com mensagem + "Tentar de novo"; sem
> isso ele ficava preso em "Gerando cobrança…". Em dev o `reactStrictMode`
> executa o efeito duas vezes, então **duas cobranças são criadas por abertura**
> — idempotência é responsabilidade do backend.
>
> **Não é mais possível criar um pagamento para um mês que já tenha um
> pagamento pendente.** `POST /pagamentos` responde `409 PAGAMENTO_PENDENTE`
> nesse caso (o QR vence em 60 min; a pendente some só depois disso, pelo cron
> de reconciliação a cada 30 min — ver [`docs/03-Backend.md` §7](./docs/03-Backend.md)).
> O front **não precisa de tratamento especial** para esse código: ele já cai
> no branch genérico de erro do `PixContent` (mensagem da API + "Tentar de
> novo"), o mesmo caminho coberto pelo teste "shows error with retry…". Só o
> `MENSALIDADE_PAGA` tem branch dedicado (confirma pagamento em vez de mostrar
> erro) — não confundir os dois códigos.
>
> **A modal PIX fecha sozinha após 5 minutos aberta** (`PixContent` em
> [`PixContent.tsx`](./src/features/responsavel/PixContent.tsx)) —
> tempo de sobra pro fluxo inteiro; evita que o polling de `GET
> /pagamentos/{txid}` (a cada 4s) rode indefinidamente se o responsável deixar
> a tela aberta sem pagar. Não fecha se o pagamento já foi confirmado
> (`paid`).

## 7. Como rodar

Gerenciador de pacotes: **Yarn 4** (node-modules linker). Node ≥ 20.

```bash
yarn            # instala dependências
yarn dev        # ambiente local (Next dev + Turbopack) em http://localhost:3000
yarn build      # build de produção
yarn start      # sobe o build de produção
yarn lint       # ESLint (flat config do Next 16)
yarn typecheck  # tsc --noEmit
yarn test       # Vitest (lógica pura) · yarn test:watch para o modo interativo
yarn format     # Prettier
```

> **Testes (épico G):** Vitest cobre a lógica crítica pura — validação de CPF,
> cálculo do simulador, `unwrap` de respostas da API e `normalizarBalanco`
> (regressão do crash do dashboard). São `*.test.ts` co-locados, ambiente `node`,
> com `describe/it/expect` importados de `"vitest"`.
>
> **QA-02 (RTL):** `AgendaScreen.test.tsx` e `FinanceiroScreen.test.tsx`
> (`features/responsavel/`) cobrem a agenda do dia (entries, destaque de
> medicação/intercorrência, faixa de cuidados, estado vazio) e o fluxo de
> pagamento PIX (abrir modal, copiar código, erro + "Tentar de novo", polling
> até "pago"). São `*.test.tsx`, ambiente `jsdom` via `// @vitest-environment
> jsdom` no topo do arquivo (config global continua `node` para os testes de
> lógica pura). `services/*` e `contexts/*` são mockados com `vi.mock` — não
> batem a API real nem dependem de `IS_DEV_DATA`. `vitest.setup.ts` registra
> `@testing-library/jest-dom` e `cleanup()` global (sem `test.globals`, RTL não
> faz auto-cleanup sozinho). Pegadinha: `userEvent.setup()` reinstala seu
> próprio stub de `navigator.clipboard` — defina o mock de clipboard **depois**
> do `userEvent.setup()`, senão ele é sobrescrito.

**Env vars** (`.env.local`, ver [`.env.example`](./.env.example)):

| Var | Uso |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base da API (`aquarela_serverless`) |
| `NEXT_PUBLIC_COGNITO_USER_POOL_ID` | Cognito User Pool (INF-02) |
| `NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID` | App Client do Cognito |
| `NEXT_PUBLIC_COGNITO_REGION` | Região AWS |

> Enquanto os IDs do Cognito não estão definidos, `IS_AUTH_CONFIGURED` fica `false`:
> a landing/simulador funcionam e as rotas com guarda ficam prontas para quando o
> Cognito for provisionado. Referência de design importada em
> [`docs/design-reference/`](./docs/design-reference) (Claude Design).

**Status da fundação (épico 0):** INF-07 (base Next + tema/tokens), INF-08
(login/logout/sessão/papel via Amplify v6 + guardas de rota + primeira senha e
redefinição), INF-09 (`services/api.ts`) e INF-10 (design system: Button,
Input, Select, Badge, Modal, Logo, ThemeToggle, RoleGuard) ✅. Landing (T-01) e Login (T-03) ✅.

**Épico A — Cadastros (front):** CAD-03 (usuários), CAD-05 (professores), CAD-07
(turmas) e **CAD-10 (criança em stepper de 4 etapas: identificação → responsáveis
→ saúde → financeiro, com validação por etapa, CPF por dígitos verificadores,
`TagInput` de alergias e resumo ao vivo)** ✅ — telas admin sob `/admin/*` com CRUD (list/create/update/soft delete),
`react-hook-form`+`yup`, estados loading/erro/vazio. A turma seleciona a professora
responsável a partir de `services/professores.ts`. Consomem `services/{usuarios,
professores,turmas}.ts` (contrato em docs/03-Backend §5).

> **Área admin fica sob `/admin/*`** (evita colisão de rota com `(professor)/turmas`).

> **Consentimento LGPD (QA-03) no cadastro de criança** — o último passo do
> stepper (`CriancaStepper.tsx`) exige marcar um checkbox de consentimento
> antes de habilitar "Cadastrar criança" (bloqueia com mensagem inline se
> tentar salvar sem marcar) e manda `consentimentoLgpd: true` de verdade no
> `POST /criancas`. Backend já exige o campo (`additionalProperties:false` +
> `required`): sem ele, ou com `false`, responde **`422
> CONSENTIMENTO_LGPD_OBRIGATORIO`** — o gate do front é só UX pra evitar esse
> round-trip, quem manda é a validação do backend. `aceitoEm` é timestamp do
> servidor (nunca do client) e o campo é **imutável depois de criado** — fora
> de `IUpdateCriancaPayload`, não faz parte do `PUT /criancas/{id}`. Só
> aparece na criação (`!editing`) — edição não pede de novo.

> **`DELETE /criancas/{id}` também apaga o usuário responsável que fica sem
> nenhuma criança vinculada** — efeito colateral automático do backend
> (Cognito + banco), não algo que o front dispara. Sem tratamento especial na
> tela de admin: a lista de usuários (`/admin/usuarios`) só reflete que a
> conta sumiu na próxima listagem. Só acontece para `papel: "responsavel"`.
> Ver `docs/03-Backend.md` §`DELETE /criancas/{id}`.

> **E-mail é único no sistema inteiro (um e-mail = um usuário = um papel).**
> "Novo professor", "Novo usuário" e a etapa **Responsáveis** do
> `CriancaStepper` consultam `POST /usuarios/verificar-email` 400 ms depois de
> parar de digitar e ao sair do campo (`useVerificacaoEmail` +
> `components/EmailStatus`). `EM_USO` desabilita **Continuar**/**Salvar**;
> `RESPONSAVEL_EXISTENTE` só informa que a criança será vinculada (irmãos).
> Antes de avançar/salvar o stepper reconsulta e barra e-mail repetido entre
> responsáveis. `409 EMAIL_IN_USE`/`400 EMAIL_DUPLICADO` do backend voltam pro
> campo (`getEmailConflito`) e o stepper volta pra etapa Responsáveis. E-mail
> de responsável já vinculado e e-mail na edição de professor/usuário são
> `readOnly`, então não são consultados. O aviso antigo do stepper, que
> listava os usuários e dizia "o acesso será criado" até para e-mail de
> professor, saiu.

**Épico C — Portal do responsável (front):** PAI-01..PAI-04 ✅ — Início (lista de
filhos + avisos + agenda de hoje), Agenda do dia (com faixa de cuidados
alergias/medicações em destaque), Histórico, Financeiro (grade de meses) e
**Pagamento PIX** (QR real via `qrcode.react` + copia-e-cola + polling/confirmação).
Layout mobile-first com bottom-tabs (`ResponsavelShell`), estado do filho ativo em
`ResponsavelContext`. Consomem `services/{criancas,agendaService,financeiroService}.ts`.
Login redireciona por papel: admin→`/admin/dashboard`, professor→`/turmas`,
responsável→`/inicio` (`HOME_BY_ROLE`).

**Foto da criança + edição pelo responsável** ✅ — `components/FotoField`
(preview + `utils/imagem.ts`, que redimensiona no canvas para 800px/JPEG 0.8) e
`components/Avatar` (foto com fallback de iniciais). A foto trafega em
**base64 no corpo** do `POST`/`PUT /criancas` (`foto: { contentType, base64 }`,
sem o prefixo `data:`); a Lambda grava no S3 e devolve `fotoUrl`. **Teto de 2MB
decodificados** — Lambda síncrona aceita 6MB de payload e base64 infla 33%, daí
o resize ser obrigatório e não só um "se passar do limite". O admin envia no
passo Identificação do stepper e pode apagar (`DELETE /criancas/{id}/foto`,
admin-only). O responsável edita o próprio filho em `/crianca/{id}/editar`
(`EditarCriancaScreen`): nome, nascimento, responsáveis, saúde e foto — **sem**
`financeiro`/`ativo` (backend responde 403) e sem `cpf`/`turmaId` (derrubam o
`PUT` inteiro por `additionalProperties:false`). Entrada pela tela Perfil.

> **E-mail de responsável vinculado é `readOnly` na tela do responsável.** O
> `PUT /criancas/{id}` faz `$set` cru em `responsaveis` — quem provisiona
> usuário/Cognito a partir do e-mail é só o `POST`. Trocar o e-mail ali mudaria
> apenas o array embutido: login e recuperação de senha continuariam no e-mail
> antigo enquanto a escola veria o novo, sem nada falhar. `usuarioId` viaja no
> form (declarado em `schemas/crianca.ts`) justamente para a linha saber se
> aquele e-mail é um login.

**Épico B/F — Professor (front):** T-09 (Minhas turmas, com pendências do dia),
T-10 (Alunos da turma, com marcador de alergia e status da agenda) e **T-11
Registrar agenda** ✅ — chips de refeição com **aceitação por refeição**
(cada refeição marcada abre seu próprio seletor de aceitação), **múltiplas
sonecas** (lista com "+ adicionar outra soneca"), atividades, humor, contador
de fraldas, intercorrências (com aviso de alerta ao responsável), observações.
Botão segue o mesmo padrão `isSubmitting ? "Salvando…" : …` das telas admin
(`saving`/`saved` reais, não otimista) e volta (`router.back()`) para a lista
de alunos da turma ao concluir. Consomem `services/professorService.ts`.

**PED-02 Planos de aula (professor)** ✅ FE — CRUD (`PlanosAulaScreen` +
`PlanoAulaFormScreen`) acessível pelo ícone de livro na tela de Alunos da turma;
título/descrição/data + chips de objetivos/materiais (`components/TagInput`). Consome `services/planosAula.ts`. **PED-01
implementado e commitado** no `aquarela_serverless` (`src/services/planosAula/`)
— rota real é `/planosAula` (não sub-recurso de turma): `GET ?turmaId=`,
`POST`/`PUT` com `turmaId` no body, sem GET por id (`getById` do front filtra
a lista em memória). Contrato atualizado em `docs/03-Backend.md`. A tela
também funciona via `NEXT_PUBLIC_USE_MOCKS=true` para preview sem depender do
deploy do backend.

> **Rotas por papel (sem colisão):** admin em `/admin/*`, professor em
> `/professor/*`, responsável na raiz (`/inicio`, `/agenda/[id]`, `/financeiro`…).
> Route groups não criam segmento de URL, então o prefixo é obrigatório.

**Professor edita o próprio cadastro** ✅ — `PerfilProfessorScreen.tsx` ficou só
com "Configurações" (atalho **Editar dados pessoais**) e "Sair da conta"; a
lista "Minhas turmas" saiu de lá (já duplicava a tab **Turmas**). O form em si
mora na rota própria `/professor/perfil/editar`
(`EditarDadosProfessorScreen.tsx`, com `CabecalhoInterno`/voltar como as demais
telas roteadas do professor): nome, telefone e formação editáveis; **e-mail
sempre `readOnly`** (login vinculado, só a administração troca). Backend
(`aquarela_serverless`) libera `GET`/`PUT /professores/{id}` pro papel
`professor` além de `admin`, com ownership (`professor.usuarioId ===
requester._id`) — mandar o campo `email` no PUT, mesmo sem mudar o valor,
responde `403`, então o front **nunca inclui `email`** no payload
(`ProfessoresService.getById`/`update`,
`schemas/professor.ts` → `meuCadastroProfessorSchema` sem esse campo). O `_id`
do próprio cadastro vem de `GET /me` → `IUsuario.professorId`, propagado em
`AppUser.professorId` (`types/user.ts`) pelo `AuthContext`.

**Épico D — Financeiro admin (front):** FIN-10/12/13/14 ✅ — **Dashboard** com KPIs
(entradas, despesas, saldo, inadimplentes) e **gráfico de barras agrupadas
entradas × despesas (12 meses)**; **Financeiro** com abas de despesas (CRUD),
inadimplentes, pagamentos, **relatórios** e **planos** (config de
preços/descontos, `PlanosTab` — antiga tela standalone "Valores do
simulador"), com **exportação `.xlsx`/`.pdf`** (`utils/exportXlsx.ts`,
`utils/exportPdfTable.ts`). Consomem `services/financeiroAdminService.ts`
e `services/configPrecosService.ts`.

> **Aba Relatórios (`RelatoriosTab`)** — grade de pagamentos por criança × 12
> meses de um ano, com KPIs do ano e export PDF/Excel. Consome `GET
> /financeiro/relatorio-anual?ano=`, normalizado por `normalizarRelatorioAnual`
> (completa os 12 meses quando a API manda só os com movimento).
>
> O badge **"Ano fechado"** aparece quando `origem === "consolidado"`: aquele
> ano já passou pelo cron `limparDadosAnoAnterior` do backend, que apaga os
> `pagamentos` do ano depois de gravar o fechamento. O número vem do snapshot,
> não de soma ao vivo — não tente conferir contra a lista de pagamentos, ela
> não existe mais para esse ano.

> **Paleta do gráfico é validada, não escolhida no olho:** entradas `#2F7FCB` ·
> despesas `#C7522B` passam nas checagens de banda de luminosidade, croma, CVD
> (ΔE 81) e contraste ≥3:1 — em claro **e** escuro. Regras seguidas: eixo único
> (nunca dual-axis), legenda sempre presente para 2+ séries, barras ≤24px com
> ponta 4px e gap de 2px, gridlines hairline, texto em tokens de texto (nunca na
> cor da série) e tooltip por marca acessível via hover **e** teclado.

**Épico E — Simulador (front):** SIM-03/SIM-04 ✅ — tela pública `/simulador` com
plano (lista dinâmica, não mais fixa em Integral/Meio período), modo **por
meses ou dias avulsos**, contador + presets, resultado com **desconto
progressivo por período** e comparativo em barras. Planos e cálculo vêm de
`ConfigPrecosService.listPlanos()` (`GET /config/precos/planos`, rota pública,
sem token) — `PLANOS_PADRAO` (`types/configPrecos.ts`) só serve de valor
instantâneo enquanto a lista carrega ou se a API estiver fora do ar. O cálculo
de desconto por meses é **100% no cliente** (`features/simulador/precos.ts`)
usando só os `descontos` reais do admin — **dias avulsos nunca tem desconto**,
mesmo em quantidade alta, porque o `configPrecos` só cobre meses e a tela não
inventa desconto que a API não informou. A landing (`Pricing.tsx`) consome a
mesma lista para os cards de preço, casando por `tipo` — uma única chamada em
vez de uma por plano.

> **Selecionar um plano decide o modo junto:** o nome do plano (`inferirModo`
> em `precos.ts`) diz se é "Diária" (→ modo dias) ou "Mensal" (→ modo meses) —
> clicar num plano diário já troca o segmentado para "Dias avulsos" e
> vice-versa, sem o usuário ter que ajustar os dois separadamente.

> O antigo `simuladorService` (que sondava `GET /simulador` com uma máquina de
> estado pra evitar corrida do StrictMode) foi removido: com os planos
> completos (inclusive `descontos`) públicos, o front não precisa mais tentar
> a rota de cálculo do backend e cair no local — já calcula certo direto.

> **Preview sem backend (`NEXT_PUBLIC_USE_MOCKS=true`):** liga login demo + fixtures
> locais (`services/devData.ts`) mesmo com Cognito já configurado, para prever as
> telas enquanto a API não tem rotas. Controla `IS_DEV_DATA` (em `config/env.ts`).
> Deixe `false`/ausente quando a API estiver no ar.

## 7.1 Lote de 01/08/2026 — Épicos J, K, L, M, N ✅ concluídos

14 pedidos da operação viraram os épicos **J** (cobrança/inadimplência, ✅),
**K** (recados com anexo, ✅), **L** (agenda v2, ✅ — MVP fechado 02/08/2026,
AG2-09 implementado 03/08/2026), **M** (mural de fotos — ✅ concluído 02/08/2026,
back-end em `aquarela_serverless` + front FOT-06/07 neste repo, ver
`docs/06-Backlog.md` §Épico M) e **N** (ajustes, ✅ — OPS-01…OPS-05 concluídos
em 02/08/2026).
Telas e regras de UI em [`docs/02-Frontend.md`](./docs/02-Frontend.md) §6.1,
contrato em [`docs/03-Backend.md`](./docs/03-Backend.md), tarefas e AC em
[`docs/06-Backlog.md`](./docs/06-Backlog.md). O que muda em código que já existe:

- **⚠️ `409 AGENDA_JA_ENVIADA` sai do contrato.** `RegistrarAgendaScreen` segue
  chamando `POST /agenda/{id}/enviar` depois de salvar, mas agora **toda edição
  renotifica** o responsável. O branch que tratava `409` pode ser removido; a
  resposta traz `{ notificado, motivo? }` e `motivo: "DEBOUNCE"` (salvamento
  dentro da janela de 10 min) significa "salvo, mas não notifiquei" — a tela não
  deve prometer envio nesse caso.
- **⚠️ Dois mecanismos de upload convivendo.** Foto de criança/professor
  **continua em base64** no corpo (teto 2MB, `utils/imagem.ts`). Anexo de
  **recado, agenda e mural** usa `POST /anexos/upload-url` → `PUT` direto no S3
  (teto 10MB), no componente novo `components/UploadAnexo`. Esse `PUT` **não pode
  passar pela instância `api`** — o interceptor injeta o `Authorization` do
  Cognito e invalida a assinatura do S3.
- **⚠️ "Inadimplente" ≠ "atrasado" na UI.** Mês vencido e não pago segue vermelho
  na grade do responsável; "inadimplente" é o estado **depois da carência**
  (`inadimplenteDesde`) e é o que alimenta o KPI do dashboard e o badge na lista
  de crianças. Rótulos diferentes — tratar os dois como a mesma coisa foi o que
  motivou a mudança.
- **⚠️ Dashboard passa a regime de caixa.** Entradas somam **pagamentos por data
  de pagamento**, não mensalidades por competência: pagamento de 31/07 de uma
  mensalidade de agosto passa a aparecer em **julho**. Rotular o card e o tooltip
  como "Entradas (regime de caixa — data do pagamento)" — a grade do responsável
  em `/financeiro` continua por competência, de propósito.
- **`GET /turmas` devolve `professores: [...]`** (plural) e mantém `professor`
  (= `professores[0]`) por um release. O `Select` de professora dentro de
  `features/admin/turmas/TurmasScreen.tsx` vira multi-select; migrar para
  `professores` e não escrever código novo em cima do campo deprecado.
- **`podeRetirar` fica `readOnly` para o responsável** em `EditarCriancaScreen`
  (o backend responde `403 PODE_RETIRAR_EXCLUSIVO_ADMIN`; o front é só UX).
- **`consentimentoImagem` é um checkbox separado e revogável** — não confundir com
  o `consentimentoLgpd`, que só aparece na criação e é imutável.
- **Telas novas:** Recados (responsável e professor) · Mural de fotos (professor e
  responsável) · Ficha de cadastro para impressão (`/admin/criancas/[id]/ficha`,
  sem lib de PDF — `window.print()` + `@media print`).

> **✅ Épico L (Agenda v2) — MVP implementado em 02/08/2026** (AG2-01…AG2-08,
> AG2-10). `RegistrarAgendaScreen.tsx` ganhou
> as seções **Presença** (presente/falta/atrasado — `atrasado` exige hora de
> chegada, validado no front espelhando o `if/then` do ajv no back) e
> **Tarefa de casa** (feito/não feito/incompleto), além de **Anexo** via
> `<UploadAnexo escopo="agenda" …>` (mesmo componente do Épico K, zero código
> novo de upload). Na leitura do responsável, `AgendaStory.tsx` colapsa os
> blocos de alimentação/sono/atividade quando `presenca.status === "falta"`
> (não faz sentido narrar refeição de quem faltou) — mas **não** colapsa em
> `atrasado`, só em falta mesmo. `HistoricoScreen.tsx` (professor e
> responsável) ganhou chip de presença/tarefa e link de anexo por dia.
>
> **Ícone de humor trocou de emoji colorido pra ícone de traço** (mesmo pedido
> que motivou mexer na tela): `HUMORES` em `types/professorAgenda.ts` agora
> carrega `icon: LucideIcon` (`Laugh`/`Smile`/`Meh`/`Frown`) em vez de
> `emoji: string` — consistente com o resto do design system, que já só usa
> ícone de traço (`Utensils`, `Moon`, `Palette`…). `AgendaEntry` ganhou um
> campo genérico `value?: string` (código cru, ex. `"feliz"`/`"falta"`) porque
> string não carrega componente React — quem renderiza escolhe o ícone a
> partir do valor via `HUMOR_ICON` (mapa exportado ao lado de `HUMORES`).

> **✅ AG2-09 (Frequência) — implementado em 03/08/2026.** `GET
> /agenda/frequencia?criancaId=&de=&ate=` (`de`/`ate` obrigatórios) devolve
> `{ presente, falta, atrasado, total }` do período — consumido por
> `AgendaService.getFrequencia` (`src/services/agendaService.ts`, default de
> 30 dias) e exibido como chip de resumo (3 caixas: Presenças/Faltas/Atrasos)
> no topo de `HistoricoScreen.tsx`, tanto do professor quanto do responsável
> (`.freqResumo`/`.freqItem`/`.freqValue`/`.freqLabel` em
> `features/historico/historico.module.css`). Some da tela quando não há nenhum dia com `presenca`
> registrada no período (`total === 0`).

> **✅ Épico M (Mural de fotos) — front implementado em 02/08/2026**
> (FOT-06/07). **Professor** — ícone na tela "Alunos da turma" (ao lado de
> Planos de aula) abre `/professor/turmas/[turmaId]/mural`
> (`MuralTurmaScreen.tsx`): lista de eventos com banner fixo das crianças da
> turma sem `consentimentoImagem` (`ProfessorService.listAlunos` já traz o
> campo), botão "Novo evento" (`NovoEventoScreen.tsx`) e detalhe
> (`EventoMuralDetalheScreen.tsx`) com `<UploadAnexo escopo="mural" …>` para
> subir fotos (resize automático, reaproveitado do Épico K/L), reordenar por
> setas ↑/↓ (sem lib de drag-and-drop) e legenda editável por foto (`onBlur`
> salva), e botão "Publicar mural" (idempotente, some depois de publicado —
> mesmo padrão binário do envio de agenda). **Responsável** — nova tab
> "Mural" no `ResponsavelShell`, rota `/mural` (`MuralScreen.tsx`): grid por
> evento/data e lightbox (`Lightbox`, componente interno do arquivo) com
> `ArrowLeft`/`ArrowRight`/`Escape` e download da foto original via `<a
> download>`. Consome `services/eventos.ts` (`EventosService`), com fallback
> `IS_DEV_DATA` completo (estado mutável em memória) para prever as telas
> sem depender do deploy do backend.
>
> **Reordenar/editar legenda depois do upload não tinha rota no contrato
> original** — só existia `POST /eventos/{id}/fotos` (vincular fotos novas).
> Foi necessário acrescentar `PUT /eventos/{id}/fotos` no
> `aquarela_serverless` (exige a lista completa das `key` já vinculadas,
> sem adicionar/remover — isso continua nas rotas dedicadas). Ver
> `docs/03-Backend.md` §"Mural de fotos por evento" nesse repo irmão.
>
> **`consentimentoImagem` ganhou a UI dos dois lados**: checkbox separado do
> LGPD em `CriancaStepper.tsx` (admin, criação **e** edição — ao contrário do
> LGPD, que só aparece na criação) e checkbox revogável em
> `EditarCriancaScreen.tsx` (responsável, seção "Mural de fotos" no fim do
> formulário). Ambos mandam `consentimentoImagem: boolean` no `POST`/`PUT
> /criancas`; a fixture `devCriancasCadastro` (Lorena) já nasce com o
> consentimento aceito para a tela de edição não abrir desmarcada por
> engano (`devCriancas` é a mesma lista, então a demo usa o formato da API).

## 7.2 O que falta (03/08/2026)

Épicos 0–N ✅. Em aberto que toca este repo:

- **QA-03 (resto)** — revisão de acesso por papel e política de retenção; a parte
  de front é conferir que nenhuma tela expõe dado fora do papel.
- **INF-11 CI/CD** — não existe `.github/workflows`; deploy é manual.
- **Cobertura RTL das telas novas** (Recados, Mural de fotos, chip de
  Frequência) fora do QA-02 ✅ — entra no QA-09 se a sessão de testes ampliar
  o escopo pro front.
- **Épico O** (manuais em PDF DOC-01…04 + E2E Cypress E2E-01…04) adiado por
  decisão do usuário.

Quadro completo em [`docs/06-Backlog.md`](./docs/06-Backlog.md) §"Situação atual".

## 8. Documentação (pasta `docs/`)

| Arquivo | Conteúdo |
|---|---|
| `00-Visao-Produto-PRD.md` | Visão, personas, papéis, épicos, user stories, MVP, roadmap |
| `01-Design-UX.md` | Princípios, identidade, telas, wireframes |
| `02-Frontend.md` | **Guia deste repo** |
| `03-Backend.md` | Contrato da API (o que este front consome) |
| `04-Banco-de-Dados.md` | Modelo de dados (referência) |
| `05-Sugestoes-Produto.md` | Evoluções priorizadas |
| `06-Backlog.md` | Tarefas por épico, estimativas, sprints |

> Ao mudar contrato de API, telas ou convenções, **atualize os docs correspondentes** para manter os dois repositórios sincronizados.
