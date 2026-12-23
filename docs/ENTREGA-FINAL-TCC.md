# Documentação Final de Entrega — TCC-PLATAFORMA

**Data:** 22/12/2026  
**Repositório:** `https://github.com/enzzodasul/TCC-PLATAFORMA-.git`

---

## 1. Apresentação do Projeto
O **TCC-PLATAFORMA** unifica a interface visual do **Five Bet** (React) ao motor matemático e servidor REST do **Slotopol** (Go), formando uma plataforma de cassino online para demonstração acadêmica com créditos virtuais fictícios.

## 2. Objetivo Acadêmico
Demonstrar a integração entre um frontend SPA moderno e um backend de alta performance com motor matemático probabilístico real, persistência relacional, autenticação JWT, carteira virtual atômica e controle de permissões administrativas, sem movimentação financeira real.

## 3. Arquitetura Geral
```text
[ Five Bet (React 18 - :3000) ]
        |  HTTP/JSON + Bearer JWT (CORS)
        v
[ Slotopol Server (Go / Gin - :8080) ]
        |---> [ Auth / JWT / Sessões ]
        |---> [ Carteira Virtual (XORM) ]
        |---> [ Motor Slotopol (Slots + Keno + PRNG) ]
        |---> [ Painel Admin (/admin/*) ]
        v
[ Banco SQLite (pure-Go modernc.org/sqlite) / PostgreSQL ]
```

## 4. Tecnologias Utilizadas
- **Backend:** Go `1.27.5`, `gin-gonic/gin v1.10.1`, `xorm.io/xorm v1.4.3`, `golang-jwt/jwt/v5`, `modernc.org/sqlite v1.64.0`.
- **Frontend:** React `^18.1.0`, `@mui/material ^5.7.0`, `styled-components ^5.3.5`, `axios ^0.27.2`, `react-router-dom v5`.

## 5. Estrutura do Repositório
- `server/` — Backend Slotopol Go (`api/`, `core/`, `game/`, `parmath/`, `prng/`, `config/`, `appdata/`).
- `five-bet/` — Frontend React (`src/Pages/`, `src/Components/`, `src/Providers/`, `src/Services/`).
- `docs/` — Relatórios das Etapas 2 a 7.

## 6. Banco de Dados
Gerenciado pelo `xorm.io/xorm` com duas engines (`XormStorage` e `XormSpinlog`), persistindo `ClubData`, `User`, `Props`, `Story`, `Walletlog`, `Banklog`, `Session`, `Spinlog` e `Multlog`. No Windows sem CGO, utiliza `modernc.org/sqlite` (pure-Go).

## 7. Autenticação
Centralizada no Slotopol (`/signup`, `/signin`, `/token`, `/signout`, `/sessions`) com JWT HS-256. O frontend envia `Authorization: Bearer <token>` via interceptor Axios.

## 8. Carteira Virtual
Fonte única de verdade no backend (`Props.wallet` + `Walletlog`). Operações de débito/crédito ocorrem exclusivamente no servidor durante sessões de jogo.

## 9. Catálogo de Jogos
Alimentado por `GET /game/list` na rota `/casino` (`five-bet/src/Pages/Casino/index.jsx`), com busca por nome/provedor e filtro por provedor.

## 10. Motor Slotopol
Motor original preservado integralmente (176 diretórios de slots em 10 provedores + 5 jogos de Keno, com cálculos de RTP em `parmath/` e PRNGs em `prng/`).

## 11. Painel Administrativo
Rota `/admin` (`five-bet/src/Pages/Admin/index.jsx`) conectada a `GET /admin/users` e `GET /admin/history`, protegidos por `core.MustAdmin(c, 0)` (`ALadmin`).

## 12. Segurança
- Senhas nunca retornadas em listagens administrativas.
- CORS configurado em `server/api/routes.go`.
- Nenhum segredo ou `.env` real versionado.

## 13. Endpoints Principais
- Auth: `/signup`, `/signin`, `/token`, `/signout`
- Carteira: `/prop/get`, `/prop/wallet/get`
- Jogos: `/game/list`, `/game/new`, `/game/info`, `/slot/bet/set`, `/slot/spin`, `/slot/collect`
- Admin: `/admin/users`, `/admin/history`

## 14. Instruções de Instalação
Consulte o [README.md](../README.md) principal.

## 15. Configuração de Ambiente
Utilize `server/.env.example` e `five-bet/.env.example` como base para os arquivos `.env` locais.

## 16. Como Executar Localmente
1. `cd server && go run . web`
2. `cd five-bet && npm install --legacy-peer-deps && npm start`

## 17. Testes Realizados
- `go test -count=1 ./util/... ./parmath/... ./api/...`: **Passou** (`util` 0.286s, `parmath` 0.227s, `api` 1.324s — inclui `TestAPI` e `TestAdminPermissions`).
- `CI=false npm run build` (em `five-bet/`): **Passou** (exit code `0`, bundle `387.44 kB` gzip).

## 18. Resultados
Todos os módulos principais (infraestrutura, autenticação, carteira virtual, catálogo, sessões de jogo, painel administrativo e permissões) compilam e passam nos testes automatizados.

## 19. Limitações Conhecidas
- Warnings de ESLint pré-existentes no `five-bet/` exigem `CI=false` no build.
- Chaves JWT padrão em `server/appdata/slot-config.yaml` devem ser substituídas antes de qualquer exposição externa.

## 20. Possibilidades de Evolução
- Migrar banco para PostgreSQL via `docker-compose.yml` em produção.
- Adicionar renderização visual animada das bobinas para jogos específicos do Slotopol.
- Limpar warnings de ESLint e atualizar dependências legadas do `five-bet/`.
