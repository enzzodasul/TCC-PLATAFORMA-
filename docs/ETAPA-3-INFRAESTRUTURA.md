# Relatório da Etapa 3 — Infraestrutura e Banco de Dados

**Data:** 22/12/2026  
**Commit base:** `3298317` (`docs: add complete technical audit report (Etapa 2)`)

---

## 1. Estado Inicial da Infraestrutura
- **Backend (`server/`):** Servidor Go 1.27 (Gin + XORM) com driver `mattn/go-sqlite3` dependente de CGO/GCC, sem middleware de CORS e sem `.env.example`.
- **Frontend (`five-bet/`):** React 18 apontando diretamente para `https://capstone-group2-alex-api.herokuapp.com` em `src/Services/api.jsx`.

---

## 2. Banco de Dados Atual
O Slotopol utiliza `xorm.io/xorm v1.4.3` com duas engines em `server/core/storage.go`:
- **`XormStorage` (Clube/Usuários/Carteira):** Sincroniza `ClubData`, `User`, `Props`, `Story`, `Walletlog`, `Banklog` e `Session`.
- **`XormSpinlog` (Histórico de Giros):** Sincroniza `Spinlog` e `Multlog`.
- Quando `ClubData` está vazio, o sistema carrega automaticamente `slot-dbinit.sql`.

---

## 3. Problema de CGO e Solução Avaliada
- **Problema:** No ambiente Windows sem GCC (`CGO_ENABLED=0`), `github.com/mattn/go-sqlite3` falha em runtime (`Binary was compiled with 'CGO_ENABLED=0'`).
- **Alternativas avaliadas:**
  1. Instalar MinGW/GCC e manter `go-sqlite3` (aumenta complexidade de setup local).
  2. **Adotar `modernc.org/sqlite` (pure-Go) com build tags (`!cgo`)** mantendo `go-sqlite3` para ambientes com `cgo` habilitado.
  3. PostgreSQL via Docker (viável para produção futura).
- **Decisão:** Implementada a opção 2 (`server/core/sqlite_cgo.go` e `server/core/sqlite_nocgo.go`), preservando 100% da compatibilidade sem exigir GCC no Windows.

---

## 4. Configurações Realizadas
- `server/core/storage.go`, `sqlite_cgo.go`, `sqlite_nocgo.go`: Suporte dual CGO / pure-Go para SQLite (`modernc.org/sqlite v1.64.0`).
- `server/api/routes.go`: Adicionado `corsMiddleware()` no `SetupRouter`.
- `five-bet/src/Services/api.jsx`: `baseURL` configurada via `process.env.REACT_APP_API_URL || 'http://localhost:8080'`.
- `server/.env.example` e `five-bet/.env.example`: Criados com variáveis de exemplo seguras.

---

## 5. Endpoints Verificados
Todos os grupos de rotas em `server/api/routes.go` (`/ping`, `/signup`, `/signin`, `/token`, `/game/*`, `/slot/*`, `/keno/*`, `/prop/*`, `/user/*`, `/club/*`) permanecem intactos e cobertos pelo `TestAPI`.

---

## 6. Configuração de CORS
Middleware `corsMiddleware()` configurado em `server/api/routes.go`:
- Origem permitida: `os.Getenv("CORS_ORIGIN")` (padrão `http://localhost:3000`).
- Métodos: `GET, POST, PUT, DELETE, OPTIONS`.
- Headers: `Origin, Content-Type, Accept, Authorization`.
- Preflight `OPTIONS` respondendo `204 No Content`.

---

## 7. Variáveis de Ambiente
- **`five-bet/.env.example`:** `REACT_APP_API_URL=http://localhost:8080`
- **`server/.env.example`:** `CORS_ORIGIN=http://localhost:3000` (e lembrete para substituição das chaves JWT padrão).

---

## 8. Segurança
- Nenhum segredo ou `.env` real versionado.
- Operações financeiras reais permanecem desativadas (ambiente acadêmico com créditos virtuais).

---

## 9. Testes Executados
- `go test ./util/... ./parmath/... ./api/...` em `server/`: **Passou** (`api` em `1.008s`, incluindo `TestAPI` com inicialização de banco SQLite em memória e fluxo completo de endpoints).
- `npm run build` (`CI=false`) em `five-bet/`: **Passou** (exit code `0`, bundle `379.55 kB` gzip).

---

## 10. Problemas Encontrados
- `gcc` ausente no Windows, resolvido com `modernc.org/sqlite` sob `!cgo`.
- Warnings de ESLint pré-existentes no `five-bet/` (não bloqueantes com `CI=false`).

---

## 11. Arquitetura Recomendada
Manter o Slotopol como backend único (motor matemático + auth + carteira + banco SQLite/PostgreSQL) e conectar o frontend React (`five-bet/`) via `REACT_APP_API_URL` com autenticação JWT.

---

## 12. Pendências para a Próxima Etapa (Etapa 4)
- Integrar `FormLogin`, `FormRegister`, `CurrentBalance` e `Transactions` do `five-bet/` aos endpoints `/signup`, `/signin`, `/token` e `/prop/wallet/*` do Slotopol.
