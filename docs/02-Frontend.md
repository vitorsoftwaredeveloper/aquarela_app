# Aquarela Kids — Front End

> Arquitetura do cliente web. Versão 0.1 — 16/07/2026

---

## 1. Stack

| Item | Escolha |
|---|---|
| Framework | Next.js 16.2 (App Router) |
| UI | React 19.2 |
| Linguagem | TypeScript 5 |
| Estilo | CSS Modules (`*.module.css` co-locado) + tema via `ThemeContext` |
| Autenticação | `aws-amplify` v6 (Cognito) |
| HTTP | `axios` + `axios-retry` |
| Formulários | `react-hook-form` + `yup` (`@hookform/resolvers`) |
| Ícones | `lucide-react` |
| PIX / QR | `qrcode.react` |
| Planilhas | `xlsx` (SheetJS) — exportação de relatórios |
| Estado global | Context API |
| Persistência local | `localStorage` (`@/storage/localStorage`) |

---

## 2. Estrutura de pastas (App Router)

```
src/
├─ app/
│  ├─ (public)/
│  │  ├─ page.tsx                 # landing
│  │  ├─ simulador/page.tsx
│  │  └─ login/page.tsx
│  ├─ (responsavel)/
│  │  ├─ layout.tsx               # guard: role=responsavel
│  │  ├─ inicio/page.tsx          # lista de filhos
│  │  ├─ agenda/[criancaId]/page.tsx
│  │  ├─ historico/[criancaId]/page.tsx
│  │  └─ financeiro/page.tsx
│  ├─ (professor)/
│  │  ├─ layout.tsx               # guard: role=professor
│  │  ├─ turmas/page.tsx
│  │  ├─ turmas/[turmaId]/page.tsx
│  │  ├─ agenda/[criancaId]/page.tsx
│  │  └─ planos-aula/page.tsx
│  ├─ (admin)/
│  │  ├─ layout.tsx               # guard: role=admin
│  │  ├─ dashboard/page.tsx
│  │  ├─ criancas/…               # lista + [id] + nova
│  │  ├─ turmas/… professores/… usuarios/…
│  │  └─ financeiro/…             # balanço, despesas, relatórios
│  └─ layout.tsx                  # providers globais
├─ components/                    # design system (Button, Input, Card, QRCode…)
├─ features/                      # telas por área + peças comuns (shell, historico, cadastroCrianca)
├─ contexts/                      # Auth, Theme, Notifications, Responsavel
├─ services/                      # api.ts (axios), um arquivo por recurso (criancas, avisos, despesas…)
├─ hooks/                         # useFetch (leitura), useAcao (escrita)…
├─ schemas/                       # yup schemas
├─ storage/localStorage.ts
├─ types/                         # tipos de domínio
└─ styles/                        # tokens.css, globals.css
```

> Grupos de rota `(responsavel)`, `(professor)`, `(admin)` isolam layouts e guardas por papel.

---

## 3. Autenticação (Cognito via Amplify v6)

- `AuthContext` encapsula `signIn`, `signOut`, `getCurrentUser`, sessão e o `role` do usuário (claim/grupo do Cognito).
- Cada `layout.tsx` de grupo verifica o papel e redireciona para `/login` ou para a home do papel correto.
- O token JWT do Cognito é anexado automaticamente às requisições (ver interceptor abaixo).

```ts
// services/api.ts
import axios from "axios";
import axiosRetry from "axios-retry";
import { fetchAuthSession } from "aws-amplify/auth";

export const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL });
axiosRetry(api, { retries: 2, retryDelay: axiosRetry.exponentialDelay });

api.interceptors.request.use(async (config) => {
  const session = await fetchAuthSession();
  const token = session.tokens?.idToken?.toString();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

### Redefinir senha (`/redefinir-senha`)

- **Telas públicas (landing, login, redefinir senha) usam o mundo visual "Quadro de rotina"** (redesign de 14/12/2026): fichas de EVA com pictograma num quadro de velcro, fundo kraft claro, contorno de tinta `#2A2320`, Fredoka (títulos) + Atkinson Hyperlegible Next (texto) + Caveat (bilhete da educadora). Tokens na classe global `.rotina` (`src/styles/rotina.css`), que também força tema claro nessas telas sobrescrevendo os tokens do app. Peças compartilhadas em `src/features/rotina/` (`MOMENTOS`, `RoutineBoard` = tablist com setas, `NowPanel` do login, `EvaCard`). O conteúdo do dia é **exemplo** e vem rotulado como tal; números, depoimentos e "mais escolhido" saíram por serem inventados. Ação principal da landing: "Agendar uma visita" no WhatsApp (`WHATSAPP_VISITA` em `landing.data.ts`). Preços continuam vindo de `ConfigPrecosService.listPlanos()`. Contrato de direção em `.impeccable/surfaces/`.
- **Portal do responsável também usa o "Quadro de rotina"** (14/12/2026): o `ResponsavelShell` monta `.rotina.rotina-app`, que mapeia os tokens do app (`--surface`, `--text`, `--grad-primary`…) para o mundo e tem **variante noturna** sob `data-theme="dark"` — o "Modo escuro" do Perfil continua funcionando. Cores por tipo de registro em `agendaVisual.tsx` (refeição verde, sono/higiene azul, atividade/tarefa lilás, humor/presença amarelo; medicação e intercorrência sempre na faixa de cuidado com ícone). Tomate só na ação de pagar. Recados e notificações são compartilhados com o professor: leem valores do mundo via fallback (`var(--r-sun, …)`, `--bubble-mine-*`), então só mudam dentro dos escopos `.rotina-app`.
- **Área do professor também no "Quadro de rotina"** (14/12/2026): o `ProfessorShell` monta `.rotina.rotina-app` (mesma variante noturna). `professor.module.css` foi reescrito mantendo os nomes de classe: cards de turma/aluno/evento como quadro, status da agenda em pílula de EVA (amarelo pendente, azul registrada, verde enviada), seções do formulário de agenda com ícone em ficha (`headIcon`, `headIconGrass`, `headIconCare`, `headIconPaper`), chips selecionados em EVA com texto tinta e intercorrência em vermelho de cuidado, faixa de alergia/medicação sempre na faixa de cuidado. Plano de aula é papel pautado com data em pílula amarela. Tomate só em **Salvar** e na confirmação de modal. Só o admin segue no visual antigo. Formulários do professor ganham layout próprio a partir de 1100px: **Registrar agenda** em duas colunas (rotina do corpo: presença, alimentação, sono, higiene · dia: atividades, tarefa, humor, intercorrência), observações e anexo lado a lado e barra de salvar fixa no rodapé (`agendaCols`/`agendaPair`/`agendaFooter`); **plano de aula** com os cards Conteúdo e Planejamento lado a lado (`formDesk` + `cardHalf`); **novo evento** e **dados pessoais** com campos em grade de 2 colunas (`fieldGrid`/`field`/`fieldFull`, `formNarrow`). No celular tudo continua em coluna única.
- **Área do admin também no "Quadro de rotina"** (14/12/2026): o `AdminShell` monta `.rotina.rotina-app` (mesma variante noturna). `admin.module.css` reaproveita o menu lateral do professor e vira quadro para card/tabela/estados; `dashboard`, `criancas` (stepper), `planosTab` e `relatoriosTab` seguem o mesmo mundo. KPIs com ícone em ficha de EVA (verde entradas, amarelo despesas, azul saldo, vermelho de cuidado inadimplentes). O gráfico usa a paleta validada (entradas `#2F7FCB`, despesas `#C7522B`) — o código ainda estava com roxo e foi alinhado à doc. `components/Stepper` (só usado no cadastro de criança) lê `--r-sun`/`--r-grass` com fallback. A ficha de impressão continua folha branca.
- **Fundo de velcro em todas as telas** (14/12/2026): a própria classe `.rotina` (`src/styles/rotina.css`) pinta a grade de pontinhos sobre o chão kraft (`--r-velcro-dot`, mais clara na variante noturna), então landing, simulador, login, recados de senha e as três áreas logadas herdam sem classe extra. Os shells usam `background-color` (não o atalho `background`, que apagaria a textura) e o `.main` ficou transparente. Some na impressão.
- "Esqueci minha senha" no login leva à rota pública `/redefinir-senha` (`features/auth/RedefinirSenhaScreen.tsx`), no visual "recado": a tela é um bilhete da escola preso no quadro (folha pautada com margem, carimbo "recado", saudação e assinatura em Caveat).
- Estados: pedir o link (e-mail) → recado enviado (reenviar com espera de 30s, ou usar outro e-mail) → nova senha → login com aviso (`/login?senha=redefinida`). Link vencido, usado ou inválido cai em "Esse link venceu" com "Pedir outro link".
- O e-mail (template no `aquarela_serverless`) traz `#u=<sub>&c=<código>`. A tela lê o fragmento uma vez e o apaga da barra de endereço (`history.replaceState`). **Nunca pôr e-mail nem código na query string.** A página é só cliente (`RedefinirSenhaEntry`, `ssr: false`) porque o fragmento não chega ao servidor; tem `noindex` e `referrer: no-referrer`.
- Conta inexistente não aparece para a pessoa: o pedido mostra "Se esse e-mail tiver conta…" do mesmo jeito.

### Splash de sessão (tela de carregamento da marca)

Enquanto o `AuthContext` restaura a sessão, o app cobre a tela com
`components/Splash` (logo Aquarela + spinner, tokens da aplicação). Antes disso,
quem já estava logado via a landing (ou o login) por um instante e era "puxado"
para o dashboard quando a sessão terminava de carregar.

Peças:

| Peça | Papel |
|---|---|
| `Splash` | visual da tela (logo + spinner + texto), overlay `position: fixed` |
| `SessionSplash` | montado em `app/providers.tsx`, dentro do `AuthProvider`; some com fade quando `loading` vira `false` |
| `SessionScript` | script inline no `<head>` (`app/layout.tsx`), no mesmo espírito do `ThemeScript` |

Detalhes que não são acidentais:

- **O splash está no HTML do servidor.** Se dependesse da hidratação, a landing
  já teria pintado — é exatamente o flash que queríamos matar.
- **É overlay, não portão:** os filhos continuam montados por baixo, então a
  landing segue no HTML (SEO) e nada remonta quando o splash sai.
- **Visitante anônimo não vê splash.** O `SessionScript` procura, antes do
  primeiro paint, um token do Cognito
  (`CognitoIdentityServiceProvider.<clientId>.LastAuthUser`) ou a sessão demo
  (`@aquarela:devSession`) e escreve `data-session="restoring" | "anon"` em
  `<html>`; em `anon` o CSS esconde o overlay de boot. Na dúvida (erro ao ler o
  storage) o splash aparece — o certo para quem está logado.
- **Só o splash de boot obedece ao `data-session`** (prop `boot`). Os outros usos
  — `RoleGuard` e o redirecionamento pós-login — acontecem depois do load e
  precisam aparecer mesmo para quem entrou sem sessão.
- `AuthRedirect` (landing) e `LoginScreen` mostram `<Splash label="Entrando…" />`
  enquanto o `router.replace` para a home do papel não termina.

---

## 4. Camada de estado (Context API)

| Context | Responsabilidade |
|---|---|
| `AuthContext` | usuário, papel, sessão Cognito |
| `ThemeContext` | tema claro/escuro, tokens |
| `NotificationsContext` | permissão de push, token FCM, toast de `onMessage` (épico I) |
| `ResponsavelContext` | filho ativo do responsável (troca entre múltiplos filhos) |
| `PageTitleContext` | título/subtítulo da tela atual na topbar dos três shells (admin, professor, responsável) |

Regra: Context para estado compartilhado entre telas; estado local (`useState`) para o que é da própria tela. Dados de servidor passam por `services/*` e são cacheados no context quando fizer sentido.

> **Cabeçalho unificado nas três visões (03/08/2026):** o título da tela mora
> na **topbar** (a barra do hambúrguer e do `ThemeToggle`), em mobile **e**
> desktop, para admin, professor e responsável. Cada tela declara
> `usePageTitle(titulo, subtitulo?)` (`contexts/PageTitleContext.tsx`, provider
> nos três layouts de papel) — nenhuma tela renderiza o próprio título. Saíram
> do conteúdo: os headers gradientes (`.header` do professor, `.gradHeader` do
> responsável) e o bloco `h1` + `.pageSub` do `pageHead` do admin, que agora só
> carrega `pageHeadActions` (botões "Adicionar", "Imprimir ficha") e nem é
> renderizado quando não há ação. Título vazio (`usePageTitle("")`) volta a
> mostrar a logo na topbar — é o que a tela de chat faz no papel professor, que
> já tem `CabecalhoInterno` próprio. O `.gradHeader` sobreviveu só no comprovante de
> pagamento (`reciboHeader`); `.pageSub` continua no CSS do admin porque a aba
> Planos usa a classe como texto auxiliar.
>
> **Esses contextos são os únicos que existem** (`src/contexts/`). As
> versões antigas deste guia listavam `Dashboard`, `Charge`, `Topbar`,
> `Birthday` e `Coach` como planejados — nenhum foi criado, e as telas
> correspondentes resolveram sem eles: dashboard e financeiro carregam direto
> pelos `services/*`, o título da barra vem de `usePageTitle`, e o card de
> aniversariante lê o `GET /criancas` que a tela já carregou. Não escreva
> código novo assumindo que existem.

---

## 5. Formulários e validação

- `react-hook-form` para todos os formulários (cadastro de criança, turma, professor, usuário; registro de agenda).
- `yup` + `@hookform/resolvers` para schemas — reaproveitar validações de CPF, e-mail, campos obrigatórios.
- Formulários longos (cadastro de criança) em **stepper** (identificação → responsáveis → saúde/cuidados → financeiro).

```ts
// schemas/crianca.ts
import * as yup from "yup";
export const criancaSchema = yup.object({
  nome: yup.string().required(),
  dataNascimento: yup.date().required(),
  cpf: yup.string().length(11).required(),
  responsaveis: yup.array().min(1).required(),
  restricoesAlimentares: yup.string().optional(),
  medicacoes: yup.array().optional(),
});
```

---

## 6. Telas técnicas por domínio

- **Agenda diária (professor):** formulário otimista — salva rápido, chips para valores comuns, faixa fixa de alergias/medicações vinda do cadastro da criança (`cuidadosDe` em `types/crianca.ts`, que lê `saude.alergias` e `saude.medicacoesContinuas`; a API não manda um campo pronto).
- **Portal do pai:** somente leitura da agenda + histórico paginado por data. **Exceção:** o responsável edita o cadastro do próprio filho em `/crianca/{id}/editar` (`EditarCriancaScreen`) — nome, nascimento, responsáveis, saúde e foto. Sem `financeiro`, `turma` e `cpf`: o backend responde `403`/rejeita o `PUT`, e a tela nem oferece os campos (faixa explicativa apontando a secretaria). **E-mail de responsável com `usuarioId` é `readOnly`** — o `PUT` não propaga para o Cognito nem para `usuarios`, então editar ali só criaria divergência entre o e-mail exibido e o de login (ver aviso em docs/03-Backend §5).
- **Foto da criança:** `components/FotoField` (admin no passo "Identificação" do stepper, responsável na tela de edição). O upload vai em **base64 no corpo** do `POST`/`PUT /criancas` e o front **sempre** redimensiona antes (`utils/imagem.ts` — 800px de lado maior, JPEG 0.8, teto de 2MB decodificados; a API corta em `422` acima disso). O preview é **controlado pelo pai** (`previewUrl`), para que um salvamento bem-sucedido volte a exibir a imagem gravada em vez do rascunho local. Exibição via `components/Avatar` (foto com fallback de iniciais + cor).
- **Financeiro (pai):** grade de meses (`services/financeiroService.ts`, estado local da tela); botão "Pagar via PIX" abre modal com `qrcode.react` (QR) e copia-e-cola; faz polling do status até "pago".
- **Etapa financeiro do cadastro de criança (`CriancaStepper.tsx`):** toggle **Plano fixo** × **Valor personalizado**. "Plano fixo" mantém o seletor de `GET /config/precos/planos` (preenche `valorMensalidade` a partir do plano e manda `financeiro.planoId` junto). "Valor personalizado" troca o seletor por um campo numérico livre (acordo fechado com os responsáveis, fora dos planos) e **omite `planoId`** do payload — o backend nunca recalcula `valorMensalidade` a partir de plano (`docs/03-Backend.md` §5), então o valor enviado é o que fica gravado, e os dois nunca são mandados como se fossem consistentes entre si.
- **Financeiro (admin) — pagamento manual em dinheiro:** ícone de carteira na lista de crianças (`CriancasScreen.tsx`) abre `FinanceiroCriancaModal.tsx` com a grade de meses da criança (mesma rota `GET /mensalidades?criancaId=&ano=` do portal do pai). Clicar num mês `aberto`/`atrasado` troca o modal para um formulário de valor recebido; confirmar chama `POST /pagamentos/manual` (`docs/03-Backend.md` §7.1) e a mensalidade passa a aparecer `pago`, igual a uma paga por PIX.
- **Simulador:** cálculo no cliente a partir dos valores configurados. Mora no mundo "Quadro de rotina" (`.rotina` + `TopBar` da landing): planos como fichas de EVA, contador com presets, faixa de velcro com uma ficha por mês (rotulada a partir do mês atual, só no cliente) ou por dia, e etiqueta de preço fixa ao lado (por mês/dia, total, valor sem desconto riscado, economia) com CTA de visita no WhatsApp (`WHATSAPP_VISITA`). Os links da `TopBar` apontam para `/#secao` para funcionar fora da landing.
- **Remover turma (`turmas/[turmaId]/page.tsx`):** `DELETE /turmas/{id}` apaga em cascata **avisos**, **planos de aula** (`planos-aula/page.tsx`) e **eventos do mural** (com as fotos) daquela turma — hard delete, sem confirmação extra do backend. O front deve avisar o admin disso antes de confirmar a remoção, e invalidar/recarregar a listagem de planos de aula em cache após o `DELETE` (`docs/03-Backend.md` §5).
- **Relatórios (admin):** exportação `.xlsx` com `xlsx` (SheetJS) e `.pdf` (`utils/exportPdfTable.ts`) a partir dos dados de `services/financeiroAdminService.ts`.
- **Redefinir senha (admin):** ícone `KeyRound` na lista de usuários (`UsuariosScreen.tsx`, ao lado de Editar/Remover) abre `RedefinirSenhaForm` — o admin digita e confirma a nova senha (`schemas/usuario.ts` → `redefinirSenhaSchema`, mín. 8 caracteres) e o front chama `UsuariosService.redefinirSenha` (`PUT /usuarios/{id}/senha`, `docs/03-Backend.md` §5). Sucesso fecha o form e abre `SenhaRedefinidaModal` — mesmo padrão copia-e-cola do `CredencialModal` do cadastro (e-mail + senha em destaque, botão "Copiar tudo"), avisando que ela só aparece nessa hora. Assim como no cadastro, o usuário é obrigado a trocá-la no próximo login — o front não coleta a senha atual nem oferece esse fluxo para o próprio usuário se autoatender.

---

## 6.1 Telas e regras do lote de 01/08/2026 (Épicos J–N)

Contrato completo em [`docs/03-Backend.md`](./03-Backend.md); tarefas e AC em
[`docs/06-Backlog.md`](./06-Backlog.md).

### Upload de anexo — novo padrão, coexistindo com o base64

O front passa a ter **dois** caminhos de upload, e escolher errado quebra:

| Caso | Mecanismo | Teto |
|---|---|---|
| Foto de **criança** e de **professor** | base64 no corpo do `POST`/`PUT` (`utils/imagem.ts`) — **sem mudança** | 2MB decodificados |
| Anexo de **recado**, **agenda** e **mural** | `POST /anexos/upload-url` → `PUT` direto no S3 | 10MB por arquivo |

Componente novo `components/UploadAnexo`:

1. Pede `POST /anexos/upload-url` com `{ escopo, nome, contentType, tamanho }`.
2. `PUT` direto na `uploadUrl` com **barra de progresso** (`XMLHttpRequest`/
   `fetch` com `ReadableStream` — `axios` com `onUploadProgress` também serve;
   **não** usar a instância `api`, que injeta o `Authorization` do Cognito e
   invalida a assinatura do S3).
3. Só depois manda a `key` no `POST /mensagens` / `PUT /agenda/{id}` /
   `POST /eventos/{id}/fotos`.

Regras:

- **Imagem passa por `utils/imagem.ts` antes do PUT** (mesmo resize da foto de
  criança). PDF sobe cru.
- **Enviar/salvar espera o upload.** `onPendentesChange` avisa quantos anexos
  ainda estão subindo ou falharam; recado, agenda e mural travam o botão até
  zerar. Upload que termina depois de o componente sair da tela é descartado —
  senão o anexo caía no próximo rascunho.
- Ao reabrir agenda salva, `abrirFormulario` guarda só `{ key, nome,
  contentType, tamanho }`: a `url` assinada que vem no `GET` derruba o `PUT`
  (`additionalProperties: false`).
- `Content-Type` do `PUT` tem que ser **exatamente** o `contentType` declarado —
  a assinatura fixa o header; qualquer divergência devolve 403 do próprio S3.
- Falha de rede é retentável **sem perder o texto já digitado** — o upload é uma
  etapa separada do envio da mensagem, não um submit único.
- Anexo já vinculado é lido por `url` presigned de 1h que vem na resposta da API.
  **Não cachear essa URL em `localStorage`** — expira e não é PII que deva
  persistir.

### Recados (Épico K)

- **Sem polling.** O recado chega por push (`onMessage`/`onBackgroundMessage`);
  o app só chama `GET /mensagens?criancaId=&desde=` quando a notificação
  chega ou quando a tela do recado ganha foreground — nunca em intervalo.
  `desde` é o `createdAt` da última mensagem já em memória, então o fetch
  busca só o delta.
- **Não há "lida" no servidor** — o backend não sabe (nem precisa saber) se o
  outro lado leu. Badge de não lidas é **contagem local**: o app guarda por
  criança o `createdAt` da última mensagem vista (`ultimaAberturaChat`) e
  conta quantas mensagens do `GET /mensagens` são mais recentes que isso.
  Reinstalar o app/trocar de device zera essa marca (mostra badge "velho" uma
  vez) — aceito, não é dado que precise sobreviver no servidor.
- **Responsável** — `/crianca/[criancaId]/recados`: thread desc paginada por
  cursor (`antesDe`), campo de texto + `UploadAnexo`.
- **Professor** — `/professor/turmas/[turmaId]/recados`: lista por aluno com
  contador de não lidas (local, ver acima).
- Admin **não envia** recado — só lê, para suporte.
- O push do recado é **genérico** ("Novo recado sobre a Sofia"). O texto da
  mensagem nunca aparece na notificação; o `onMessage` em primeiro plano
  (NOT-14) segue a mesma regra no toast.

### Mural de fotos (Épico M)

- **Professor** — entrada pela tab **Mural** do `ProfessorShell` →
  `/professor/mural` (`MuralTurmasScreen`, que usa o mesmo `EscolherTurma` das tabs
  "Turmas" e "Planos"), que leva a `/professor/turmas/[turmaId]/mural`. O atalho por
  ícone na tela de Alunos da turma saiu junto com o header duplicado dela.
- **Professor** — `/professor/turmas/[turmaId]/mural`: criar evento, seleção
  múltipla de fotos com resize + progresso, reordenar, legenda, alternar
  rascunho × publicado. **Aviso fixo no topo com os nomes das crianças da turma
  sem `consentimentoImagem`** — é o controle real de quem não pode aparecer;
  a marcação por foto (`criancasIds`) é opcional e serve de reforço.
- **Responsável** — `/mural` (`?evento={id}` abre o álbum, usado pelo push): grid por evento/data, lightbox navegável por
  teclado, download da foto original. Só vê `publicado: true`.
- **Consentimento de imagem** é um checkbox **separado** do consentimento LGPD
  no `CriancaStepper` (admin) e **revogável** pelo responsável em
  `EditarCriancaScreen` — ao contrário do `consentimentoLgpd`, que só aparece na
  criação e é imutável. Não confundir os dois na UI.

### Agenda diária v2 (Épico L)

- **Tarefa de casa:** 3 chips (`feito` / `não feito` / `incompleto`) + observação
  opcional. Leitura do responsável com **ícone + texto**, nunca só cor.
- **Presença:** seletor `presente` / `falta` / `atrasado`. `atrasado` **exige**
  hora de chegada (o backend valida com `if/then` no ajv). `falta` **colapsa** os
  blocos de alimentação/sono/atividade — não faz sentido preencher.
- **Anexos na agenda:** professor anexa via `UploadAnexo`, responsável baixa na
  tela de agenda e no histórico. Máx. 5 por dia.
- ⚠️ **`PUT /agenda/{id}` não é patch parcial** (regra já vigente, agora com mais
  campos em jogo): campo omitido no corpo é lido como **esvaziado**. O formulário
  continua mandando o **estado completo** a cada `Salvar` — incluindo
  `tarefaCasa`, `presenca` e `anexos`.
- ⚠️ **`409 AGENDA_JA_ENVIADA` deixou de existir.** `RegistrarAgendaScreen`
  continua chamando `POST /agenda/{id}/enviar` automaticamente depois de salvar,
  mas agora **toda edição renotifica** o responsável ("agenda atualizada"). O
  branch que tratava `409` pode ser **removido**. A resposta traz
  `{ notificado, motivo? }` — `motivo: "DEBOUNCE"` significa salvamento dentro da
  janela de 10 min, e a tela deve mostrar "salvo" sem prometer que notificou.

### Cobrança e inadimplência (Épico J)

- **Responsável:** badge/faixa de pendência no bottom-tab e na Início — quem não
  recebe push (iPhone sem PWA instalado) precisa ver a cobrança ao abrir o app.
  O push de cobrança leva `dados.tipo = "cobranca"` e deve abrir `/financeiro`.
- **Admin:** botão "Disparar cobranças agora" na tela de financeiro, com
  **prévia via `dryRun: true`** antes de confirmar — mostra quem seria notificado
  e **quantos estão sem token válido** (o buraco de cobertura do canal push).
- **"Inadimplente" ≠ "atrasado" na UI.** Mês vencido e não pago continua vermelho
  na grade do responsável; "Inadimplente" é o estado **depois da carência**
  (`inadimplenteDesde`) e é o que alimenta o KPI do dashboard e o badge na lista
  de crianças. Usar rótulos diferentes — tratar os dois como a mesma coisa foi
  exatamente o que motivou a mudança.
- Configuração da carência (`diasCarencia`, em dias a partir do vencimento) entra na aba **Planos**
  da tela Financeiro (`PlanosTab`, dentro de `FinanceiroAdminScreen`) — antiga
  tela standalone "Valores do simulador" (`/admin/simulador`) foi incorporada
  como terceira aba, ao lado de Despesas e Inadimplentes.

### Dashboard — regime de caixa (OPS-02)

O card "Entradas do mês" e o gráfico de 12 meses passam a somar **pagamentos por
data de pagamento**, não mensalidades por competência. Um pagamento feito em
31/07 de uma mensalidade de agosto passa a aparecer em **julho** — que é o que o
admin esperava ver.

- Rotular explicitamente: **"Entradas (regime de caixa — data do pagamento)"**
  no card e no tooltip do gráfico. Sem o rótulo, o número parece divergir da
  grade de competências que o responsável vê em `/financeiro` — que continua por
  competência, de propósito.
- Nada muda em `BalancoChart.tsx` além do rótulo: a forma da resposta de
  `GET /financeiro/balanco` é a mesma.

### ✅ Múltiplos professores por turma (OPS-03)

- Formulário de turma vive dentro de `features/admin/turmas/TurmasScreen.tsx`
  (não há `TurmaForm` separado): o campo de professora virou uma **checklist de
  checkboxes** (`.checkList`/`.checkItem` em `admin.module.css`), não um
  `Select` nativo — `<select multiple>` não segue o mesmo visual do design
  system (box + chevron) e teria UX pior que uma lista com chip de seleção.
  Estado gerenciado via `watch`/`setValue` do `react-hook-form` (não há
  `register` direto de array de checkboxes); yup exige `min(1)`.
- `Turma.professorIds: string[]` substitui `professorId` no tipo do front —
  **sem** campo derivado de compat aqui (o front não tem consumidor externo do
  formato antigo; a compat de 1 release é só contrato de API pro caso de outro
  cliente). `Turma.professores?: {...}[]` substitui `professor`.
- `TurmasScreen` lista os nomes dos professores separados por vírgula na coluna
  "Professor(as)".
- `services/devData.ts` (`devTurmas`) atualizado para `professorIds`/`professores`.

### ✅ Ficha de cadastro para impressão (OPS-04)

`FichaCriancaScreen` (`features/admin/criancas/FichaCriancaScreen.tsx`), rota
`/admin/criancas/[criancaId]/ficha`. Botão "Imprimir ficha" na lista
(`CriancasScreen`, ícone `Printer` ao lado de editar/mover/remover) **e** no
detalhe (header do `CriancaStepper` em modo edição). **Sem endpoint novo**
(`CriancasService.getCadastro` já traz tudo) e **sem lib de PDF** — impressão
nativa do browser (`window.print()`), que já oferece "Salvar como PDF".

CSS dedicado (`ficha.module.css`): `@page { size: A4; margin: 12mm }` + a
"folha" (`.paper`) sempre em cores fixas de papel (fundo branco, texto escuro),
independente do tema claro/escuro ativo no admin — é um documento, não uma
tela do app. `@media print` em `features/shell/AppShell.module.css` esconde `.sidebar`/
`.topbar`/`.mobileNav*` do `AppShell` (aplica em qualquer página impressa,
não só na ficha — inofensivo, ninguém quer o menu no papel). A toolbar
("Voltar"/"Imprimir ficha") também some no print via `.toolbar { display:none }`
escopado ao próprio `ficha.module.css`.

Conteúdo: foto (`Avatar`), identificação (nome, nascimento, CPF, turma),
responsáveis **com badge "Pode retirar a criança" quando `podeRetirar: true`**,
saúde (alergias/restrições em destaque vermelho, medicações contínuas,
condições atípicas, cuidados especiais, observações — oculta a seção inteira
se não houver nada relevante), financeiro (valor + dia de vencimento),
consentimento LGPD (data do aceite) e rodapé com data/hora de emissão + aviso
de documento confidencial. `CriancaCadastro.consentimentoLgpd?: { aceito,
aceitoEm }` foi adicionado ao tipo (existia no backend, faltava no front).

### Responsável não adiciona nem autoriza retirada (✅ OPS-01)

Em `EditarCriancaScreen` (responsável) o toggle "Pode retirar a criança" fica
`disabled` (checkbox não respeita `readOnly` em nenhum browser), com faixa
explicativa ("Só a secretaria autoriza quem pode retirar a criança"). O botão
"Adicionar responsável" **não existe** nessa tela — responsável não inclui
gente nova na lista, só edita nome/telefone/CPF de quem já está lá; no lugar
do botão, uma nota fixa explica que é a secretaria quem adiciona. Também não
pode remover uma entrada que já tem `podeRetirar: true`. No admin
(`CriancaStepper`) segue tudo editável e livre.

> O bloqueio no front é **UX**: o backend responde
> `403 PODE_RETIRAR_EXCLUSIVO_ADMIN` de qualquer jeito, e é ele que vale.

### ✅ Aniversário (OPS-05) — card do admin implementado

O push (responsáveis + professores) é disparado pelo cron do backend (08:00
GMT-3, `notificarAniversariantes`) — o front não participa desse envio. O que
o admin vê (`DashboardScreen.tsx`) é um card próprio: `ehAniversarioHoje`
(`types/criancaCadastro.ts`, compara `"MM-DD"` por string — evita fuso na
conversão de `Date`) filtra a lista de `CriancasService.listCadastros()` **já
carregada** pelo dashboard (sem chamada nova) e mostra "Hoje é aniversário de
{nome}! 🎉" (ou a lista, se mais de uma criança fizer aniversário no mesmo
dia). Só aparece quando há aniversariante — não ocupa espaço à toa.

⚠️ `BirthdayContext` **não existe e não vai existir** — §4 já foi corrigida
(`src/contexts/` tem só `Auth`, `Notifications`, `Responsavel`, `Theme`). O
card de aniversariante na **Início do responsável** e na
**lista de alunos do professor** (mencionados no backlog como "mais simples
nesta escala: ler direto do `GET /criancas`") **ainda não foram
implementados**. O push já chega para os dois papéis independente disso; falta
só o reforço visual dentro do app.

---

## 7. Pagamento PIX no cliente

```tsx
import { QRCodeSVG } from "qrcode.react";
// 1) POST /pagamentos → retorna { pixCopiaECola, txid }
// 2) exibe <QRCodeSVG value={pixCopiaECola} /> + botão copiar
// 3) polling GET /pagamentos/:txid até status === "pago" (ou push/webhook no futuro)
```

---

## 8. Padrões e qualidade
- **Componentização:** design system em `components/`, domínios em `features/`.
- **Tipagem forte:** `types/` compartilha contratos com o back (idealmente gerados do schema da API).
- **Acessibilidade:** rótulos, foco, contraste (ver doc de Design).
- **Env vars:** `NEXT_PUBLIC_API_URL`, IDs do Cognito (User Pool, Client) — sem segredos no cliente.
- **Testes:** React Testing Library para componentes críticos (agenda, pagamento).

---

## 9. Pontos de atenção
- App Router: preferir **Server Components** para páginas de leitura e **Client Components** onde há estado/formulário (`"use client"`).
- Sessão Cognito: renovar token expirado antes de chamadas (o `fetchAuthSession` já cuida do refresh).
- `localStorage` apenas para preferências/rascunhos — nunca dados sensíveis de saúde.
