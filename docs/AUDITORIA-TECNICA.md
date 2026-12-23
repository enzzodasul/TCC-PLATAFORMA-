# Relatório de Auditoria Técnica — TCC-PLATAFORMA

**Data:** 22/12/2026  
**Repositório:** `https://github.com/enzzodasul/TCC-PLATAFORMA-.git`  
**Escopo:** Auditoria completa dos projetos `server/` (Slotopol Go) e `five-bet/` (Frontend React).

---

## 1. Arquitetura Atual

O repositório centralizado contém dois sistemas independentes:
- **`server/` (Slotopol):** Monólito modular em Go (`github.com/slotopol/server`) com CLI (`cobra`/`viper`), servidor HTTP REST (`gin-gonic/gin`), ORM (`xorm.io/xorm`) e motor matemático próprio para jogos de slots e keno (`game/`, `parmath/`, `prng/`).
- **`five-bet/` (Five Bet):** Single-Page Application (SPA) em React 18 (`react-scripts` / Create React App) originalmente conectada a uma API externa desativada (`capstone-group2-alex-api.herokuapp.com`) e à API esportiva `v3.football.api-sports.io`.

---

## 2. Tecnologias Utilizadas

| Camada | `server/` (Slotopol) | `five-bet/` (Five Bet) |
| :--- | :--- | :--- |
| Linguagem / Runtime | Go 1.27 (`go1.27.5 windows/amd64`) | Node.js `v26.13.0`, npm `11.20.0`, React `^18.1.0` |
| Framework Web / UI | `gin-gonic/gin v1.10.1` | `@mui/material ^5.7.0`, `styled-components ^5.3.5`, `framer-motion ^6.3.3` |
| Roteamento / Estado | Gin Router + Middlewares JWT/Basic | `react-router-dom` v5, React Context API (`Providers/`) |
| Persistência | `xorm.io/xorm v1.4.3` (SQLite3, MySQL, PostgreSQL) | Sem banco próprio (consumia API REST externa via `axios`) |
| Autenticação | JWT HS-256 (`golang-jwt/jwt/v5`) + sessões/nonce | Token JWT armazenado no cliente (via `localStorage`) |
| Segurança / Crypto | `golang.org/x/crypto`, PRNGs (`chacha20`, `pcg`, `wyrand`, `xoshiro256pp`) | Validação de formulários com `react-hook-form` + `yup` |

---

## 3. Funcionalidades Existentes

### Slotopol (`server/`)
- **Autenticação e Sessões:** Cadastro (`/signup`), login (`/signin`), renovação de token (`/token`), logout (`/signout`), listagem de sessões (`/sessions`), ativação por código (`/sendcode`, `/activate`).
- **Usuários e Propriedades:** Consulta (`/user/is`), renomear (`/user/rename`), alteração de senha (`/user/secret`), remoção (`/user/delete`), carteira e propriedades (`/prop/get`, `/prop/wallet/get`, `/prop/wallet/add`, `/prop/rtp/get`, `/prop/rtp/set`).
- **Clubes (Banca/Operador):** Listagem (`/club/list`), informações (`/club/info`), jackpot (`/club/jpfund`), cashin (`/club/cashin`).
- **Motor de Jogos:** Criação de instância (`/game/new`), entrada (`/game/join`), catálogo (`/game/list`, `/game/algs`), apostas/linhas/giros/doubleup/collect para Slots (`/slot/*`) e Keno (`/keno/*`).
- **Cálculo Matemático e RTP:** Pacote `parmath/` com cálculos de variância, quantis e bankroll, além de 175 arquivos YAML embutidos e 219 objetos carregados na inicialização.

### Five Bet (`five-bet/`)
- **Interface Dark Theme:** Layout responsivo com `@mui/material` e `styled-components`.
- **Telas:** `Home`, `Dashboard`, `ContactUs`, `Promotions`, `Privacy`, `Terms`, `Sports` (fora do escopo), `Error`.
- **Componentes Reutilizáveis:** `Header`, `SideBar`, `Footer`, `FormLogin`, `FormRegister`, `CurrentBalance`, `Transactions`, `RecentActivity`, `Settings`, `Banner`, `HowWorks`.

---

## 4. Funcionalidades Incompletas / Ausentes

- **Integração Frontend ↔ Slotopol:** O `five-bet/` não possui nenhuma tela de jogo de slot/keno nem integração com os endpoints do Slotopol.
- **API Original do Five Bet:** A URL `https://capstone-group2-alex-api.herokuapp.com` está fora do ar/descontinuada.
- **Painel Administrativo:** O Slotopol possui rotas de `/club/*` e `/prop/*`, mas não há interface administrativa dedicada no frontend nem controle de papéis (RBAC admin vs. usuário comum) adaptado para o TCC.
- **Histórico Detalhado e Auditoria:** Falta exposição estruturada de histórico de partidas, movimentações da carteira virtual e logs administrativos no frontend.

---

## 5. APIs Disponíveis (Slotopol)

Principais grupos de rotas mapeados em `server/api/routes.go`:
- **Sistema:** `/ping`, `/authping`, `/servinfo`, `/memusage`, `/diskusage`
- **Auth:** `/signis`, `/sendcode`, `/activate`, `/signup`, `/signin`, `/token`, `/signout`, `/sessions`
- **Jogos (comum):** `/game/algs`, `/game/list`, `/game/new`, `/game/join`, `/game/info`, `/game/rtp/get`
- **Slots:** `/slot/bet/get`, `/slot/bet/set`, `/slot/sel/get`, `/slot/sel/set`, `/slot/mode/set`, `/slot/spin`, `/slot/doubleup`, `/slot/collect`
- **Keno:** `/keno/bet/get`, `/keno/bet/set`, `/keno/sel/get`, `/keno/sel/set`, `/keno/sel/getslice`, `/keno/sel/setslice`, `/keno/spin`
- **Propriedades/Carteira:** `/prop/get`, `/prop/wallet/get`, `/prop/wallet/add`, `/prop/al/get`, `/prop/al/set`, `/prop/rtp/get`, `/prop/rtp/set`
- **Usuário e Clube:** `/user/*` e `/club/*`

---

## 6. Jogos Encontrados

### Slots (`server/game/slot/` — 176 diretórios de jogos em 10 provedores)
- `ct`: 73 jogos
- `novomatic`: 36 jogos
- `agt`: 32 jogos
- `netent`: 13 jogos
- `playtech`: 6 jogos
- `igt`: 5 jogos
- `megajack`: 4 jogos
- `playngo`: 3 jogos
- `aristocrat`: 2 jogos
- `betsoft`: 2 jogos

### Keno (`server/game/keno/` — 5 jogos)
- `americankeno`, `firekeno`, `kenocenturion`, `kenofast`, `kenoluxury`

*Observação:* Todos os provedores/jogos estão estruturados em pacotes Go reais com tabelas/regras YAML embutidas (`175 embedded yaml files`, `219 objects loaded`).

---

## 7. Estado de Execução Local

- **Backend Go (`server/`):**
  - `go build -o NUL .`: **Sucesso** (exit code `0`).
  - `go test ./util/... ./parmath/...`: **Passaram** (`util` em `0.346s`, `parmath` em `0.284s`).
  - `go test ./api/...`: **Falhou** em `TestAPI` (`play_test.go:458`) porque o binário foi compilado com `CGO_ENABLED=0` e `github.com/mattn/go-sqlite3` exige `CGO_ENABLED=1` (compilador C/GCC).
- **Frontend React (`five-bet/`):**
  - `npm install --legacy-peer-deps`: **Sucesso** (1.384 pacotes instalados; necessário `--legacy-peer-deps` devido a conflitos de peer dependencies legadas).
  - `npm run build` (com `CI=false`): **Sucesso** com warnings de lint (`no-unused-vars`, `exhaustive-deps`), gerando bundle de `379.46 kB` (gzip).

---

## 8. Problemas Identificados

1. **`go-sqlite3` exige CGO no Windows:** Sem GCC/CGO habilitado, o SQLite do `xorm` falha em runtime (`Binary was compiled with 'CGO_ENABLED=0'`).
2. **Segredos/Chaves padrão:** `server/appdata/slot-config.yaml` continha `brevo-api-key` exposta (já sanitizada na Etapa 1) e chaves JWT padrão (`access-key` / `refresh-key`) que devem ser substituídas via variáveis de ambiente.
3. **Dependências legadas no `five-bet/`:** React Scripts 5.0.1 + `react-router-dom` v5 + pacotes antigos exigem `--legacy-peer-deps`.
4. **Warnings de ESLint no `five-bet/`:** Diversas variáveis não utilizadas e hooks com dependências faltantes.

---

## 9. Riscos Técnicos

- **Risco de Banco de Dados no Windows:** Dependência de CGO para SQLite pode travar desenvolvimento local se não migrarmos para driver pure-Go (`modernc.org/sqlite`) ou PostgreSQL/MySQL via Docker.
- **Risco de CORS e Sessão:** O frontend React (porta `3000`) e o backend Go (porta padrão do Slotopol, ex. `8080`) precisarão de configuração explícita de CORS ou proxy reverso em desenvolvimento.
- **Risco de Escopo:** Tentar portar todos os 181 jogos de uma vez para UI customizada atrasaria o projeto; recomenda-se criar um renderer genérico de grade/bobinas orientado aos dados retornados pelo `/slot/spin` do Slotopol.

---

## 10. Componentes Reutilizáveis (`five-bet/`)

- **Layout e Navegação:** `Header`, `SideBar`, `Footer`, `DarkTheme` (`src/Themes`), `GlobalStyle`.
- **Autenticação:** `FormLogin`, `FormRegister`, `Input`.
- **Área do Usuário e Carteira:** `CurrentBalance`, `Transactions`, `RecentActivity`, `Settings`.
- **Marketing/Institucional:** `Banner`, `HowWorks`, `Privacy`, `Terms`, `ContactUs`.
- **Descartar/Ignorar:** `Sports`, `Banner-Sport`, `ModalBetting` (esportivo), `Providers/FootballMatches`.

---

## 11. Arquitetura Recomendada

- **Backend Único (Slotopol Go):** Preservar integralmente o motor matemático, PRNG, sessões e rotas de jogos do Slotopol. Adicionar middleware de CORS, suporte a banco SQLite pure-Go (ou PostgreSQL) e endpoints complementares apenas para o que faltar (ex.: histórico detalhado de partidas/transações e visão administrativa).
- **Frontend Unificado (React):** Aproveitar o layout, tema escuro e componentes de conta/carteira do `five-bet/`, removendo módulos esportivos e conectando `axios` diretamente à API do Slotopol.
- **Banco de Dados Único:** Centralizar usuários, saldos virtuais, sessões e histórico de giros no banco gerenciado pelo `xorm` no backend Go, garantindo atomicidade nas operações de débito/crédito.

---

## 12. Plano de Integração (Próximas Etapas)

1. **Etapa 3 — Infraestrutura e Banco de Dados:** Resolver driver SQLite pure-Go (ou Docker PostgreSQL), configurar variáveis de ambiente seguras e habilitar CORS no Gin.
2. **Etapa 4 — Autenticação e Carteira Unificada:** Conectar `FormLogin`, `FormRegister`, `CurrentBalance` e `Transactions` aos endpoints `/signup`, `/signin`, `/token`, `/prop/wallet/*`.
3. **Etapa 5 — Catálogo e Motor de Jogos:** Criar catálogo com busca/filtros consumindo `/game/list` e implementar tela de jogo genérica conectada a `/game/new`, `/slot/bet/set`, `/slot/spin` e `/slot/collect`.
4. **Etapa 6 — Painel Administrativo e Histórico:** Implementar área administrativa protegida por permissão e histórico persistente de partidas/movimentações.
5. **Etapa 7 — Testes End-to-End e Documentação Final:** Validar todos os fluxos (concorrência, persistência após reinício, permissões) e finalizar documentação do TCC.
