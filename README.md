# TCC-PLATAFORMA

Plataforma unificada de cassino online desenvolvida em ambiente acadêmico controlado, utilizando créditos virtuais fictícios e sem movimentação financeira real.

Integra o frontend React (**Five Bet**) ao motor matemático e servidor REST em Go (**Slotopol**).

---

## Estrutura do Repositório

- `server/` — Backend Go (Slotopol): motor de slots/keno, PRNG, autenticação JWT, carteira virtual e API REST (`gin` + `xorm`).
- `five-bet/` — Frontend React 18: interface dark theme, autenticação, carteira, catálogo (`/casino`) e painel administrativo (`/admin`).
- `docs/` — Relatórios técnicos de auditoria, infraestrutura, integração e entrega final do TCC.

---

## Requisitos

- **Go:** 1.27+ (`go1.27.5`)
- **Node.js:** 18+ (testado com `v26.13.0` e `npm 11.20.0`)
- **Git**

---

## Instalação e Execução Local

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
go run . web
```
O servidor iniciará na porta padrão configurada no `slot-config.yaml` (ex.: `8080`) com suporte nativo a SQLite pure-Go (`modernc.org/sqlite`) no Windows.

### 2. Frontend (`five-bet/`)
```bash
cd five-bet
cp .env.example .env
npm install --legacy-peer-deps
npm start
```
A aplicação estará disponível em `http://localhost:3000`.

---

## Testes

- **Backend Go:**
  ```bash
  cd server
  go test -count=1 ./util/... ./parmath/... ./api/...
  ```
- **Frontend React (Build de Produção):**
  ```bash
  cd five-bet
  CI=false npm run build
  ```

---

## Documentação Técnica

- [Auditoria Técnica](docs/AUDITORIA-TECNICA.md)
- [Infraestrutura e Banco de Dados](docs/ETAPA-3-INFRAESTRUTURA.md)
- [Autenticação e Carteira Virtual](docs/ETAPA-4-AUTENTICACAO-CARTEIRA.md)
- [Catálogo de Jogos e Motor Slotopol](docs/ETAPA-5-CATALOGO-JOGOS.md)
- [Painel Administrativo, Histórico e Permissões](docs/ETAPA-6-ADMIN-HISTORICO-PERMISSOES.md)
- [Entrega Final do TCC](docs/ENTREGA-FINAL-TCC.md)
