# Piloto Golden Tiger — Etapas 2 e 3 (PixiJS + Motor Go Original)

**Data:** 22/12/2026  
**Commits:** `c3b10d3` (backend Go), `feat(goldentiger)` (frontend PixiJS)

---

## 1. Motor Go Original (`server/game/slot/fivebet/goldentiger/`)
- Grade **3×3**, 5 linhas fixas, 7 símbolos originais (`1=Wild/Tigre`, `2=Ouro`, `3=Jade`, `4=Envelope`, `5=Fogos`, `6=Tangerina`, `7=Lanterna`).
- Multiplicador **10×** automático quando todas as 9 posições formam combinação vencedora.
- Endpoint `POST /fivebet/goldentiger/spin` protegido por `Auth(true)` e integrado atomicamente à carteira `XormStorage` (`Props.wallet` + `Walletlog`).
- Testes unitários: `go test -v ./game/slot/fivebet/goldentiger/...` (**Passou**, `0.192s`).

## 2. Palco Visual PixiJS (`five-bet/src/Games/titles/golden-tiger/`)
- `GoldenTigerPixiStage.jsx`: Renderização 2D via `pixi.js ^8.0.0` com moldura dourada, células estilizadas, destaque de linhas vencedoras e adaptação responsiva.
- `GoldenTigerGame.jsx`: Cenário oriental vermelho/ouro, seletor de apostas (`5`, `10`, `25`, `50`), botão **GIRAR** protegido contra cliques duplicados e saldo virtual atualizado pelo servidor.
- Build React: `CI=false npm run build` (**Passou**).
