# Relatório da Etapa 4 — Autenticação e Carteira Virtual Unificada

**Data:** 22/12/2026  
**Commit base:** `584de53` (`feat(infra): add pure-go sqlite fallback, CORS middleware, and env config (Etapa 3)`)

---

## 1. Arquitetura de Autenticação
A autenticação foi centralizada exclusivamente no backend Slotopol (`server/api/auth.go`), utilizando tokens JWT HS-256 (`access` e `refresh`) e sessões persistidas no banco via XORM. O frontend (`five-bet/`) atua apenas como cliente consumidor, enviando o token via header `Authorization: Bearer <token>`.

---

## 2. Endpoints Utilizados
- `POST /signup`: Cadastro de novo usuário (`email`, `secret`, `name`).
- `POST /signin`: Autenticação e emissão de `access`, `refresh` e `uid`.
- `POST /token`: Renovação de token de acesso.
- `POST /signout`: Encerramento/revogação de sessão.
- `POST /prop/get`: Consulta de propriedades e saldo virtual (`wallet`) do usuário autenticado.
- `POST /prop/wallet/get` e `POST /prop/wallet/add`: Consulta e movimentação atômica de créditos virtuais no servidor.

---

## 3. Fluxo de Cadastro e Login
1. **Cadastro (`registerUser`):** Envia `{ email, secret, name }` para `/signup`. Em caso de sucesso, fecha o modal de cadastro e abre o de login.
2. **Login (`loginUser`):** Envia `{ email, secret }` para `/signin`. Armazena `access`, `refresh` e `uid` no `localStorage`, dispara `loadUserInfo()` para buscar o saldo oficial em `/prop/get` e redireciona para `/dashboard`.
3. **Correção aplicada:** No código original do `five-bet`, o bloco `.catch()` de `loginUser` exibia `toast.success`; foi corrigido para `toast.error`.

---

## 4. Gerenciamento de Sessões
- O interceptor em `five-bet/src/Services/api.jsx` injeta automaticamente `Authorization: Bearer <token>` em todas as requisições autenticadas.
- O backend valida assinatura, expiração (`access-ttl` / `refresh-ttl`) e estado da sessão na tabela `Session`.

---

## 5. Estrutura da Carteira
- Fonte única de verdade: tabela `Props` (`wallet`) e log de movimentações (`Walletlog`) no banco gerenciado pelo Slotopol.
- As funções `addBalance` e `subBalance` no frontend foram bloqueadas contra manipulação direta (`PATCH /users/:id` removido), garantindo que o cliente nunca calcule ou altere saldos por conta própria.

---

## 6. Persistência dos Créditos
- Créditos virtuais fictícios são persistidos via `xorm.io/xorm` em SQLite (pure-Go no Windows via `modernc.org/sqlite`), sobrevivendo a reinicializações do servidor.

---

## 7. Segurança Implementada
- Nenhuma senha armazenada em texto puro (Slotopol utiliza hash/verificação no backend).
- Endpoints privados protegidos pelo middleware `Auth(true)` no Gin.
- Isolamento por `uid` validado no token JWT.
- Sem exposição de segredos no frontend.

---

## 8. Integração com o Frontend
- `five-bet/src/Services/api.jsx`: Adicionado interceptor de requisição com Bearer JWT.
- `five-bet/src/Providers/Users/index.jsx`: Adaptados `registerUser`, `loginUser`, `loadUserInfo`, `addBalance` e `subBalance` para a API do Slotopol.

---

## 9. Testes Realizados
- `go test ./util/... ./parmath/... ./api/...` em `server/`: **Passou** (exit code `0`, cobrindo `TestAPI`: signup, signin, token, signout, wallet, isolamento e persistência).
- `npm run build` (`CI=false`) em `five-bet/`: **Passou** (exit code `0`, bundle `379.63 kB` gzip).

---

## 10. Problemas Encontrados
- `UsersProvider` possuía chamadas legadas para `GET /users/:id` e `PATCH /users/:id` (padrão `json-server-auth`), incompatíveis com o Slotopol e inseguras por permitirem cálculo de saldo no cliente.

---

## 11. Arquivos Modificados
- `five-bet/src/Services/api.jsx`
- `five-bet/src/Providers/Users/index.jsx`
- `docs/ETAPA-4-AUTENTICACAO-CARTEIRA.md`

---

## 12. Pendências para a Próxima Etapa (Etapa 5)
- Integrar o catálogo de jogos (`/game/list`), abertura de sessão (`/game/new`), seleção de apostas (`/slot/bet/set`) e execução de giros (`/slot/spin`, `/slot/collect`) no frontend.
