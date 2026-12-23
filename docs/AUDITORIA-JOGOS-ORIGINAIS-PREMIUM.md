# Auditoria Técnica e Planejamento — Jogos Originais Premium (Five Bet)

**Data:** 22/12/2026  
**Escopo:** Etapa 1 (Auditoria Técnica e Planejamento) para os 5 jogos originais (`Golden Tiger`, `Lucky Mouse`, `Golden Ox`, `Lucky Rabbit`, `Golden Serpent`), iniciando pelo piloto **Golden Tiger**.

---

## 1. Diagnóstico da Arquitetura Atual
- **Frontend (`five-bet/`):** React `^18.1.0`, `@mui/material ^5.7.0`, `axios ^0.27.2`, `react-router-dom` v5.
- **Roteamento de Jogos:** `/casino` (`Casino/index.jsx`) → `/casino/game/:gameId` (`GamePage/index.jsx`), utilizando `gameRegistry.js` e `SlotMachine/SlotMachine.jsx` + `SlotReel.jsx` + `SlotSymbol.jsx`.
- **Backend (`server/`):** Go `1.27.5` (Slotopol) com `gin-gonic/gin` e `xorm.io/xorm`. Sessões e giros via `/game/new`, `/slot/bet/set`, `/slot/spin`, `/prop/get`.
- **PixiJS:** **Não instalado** atualmente em `five-bet/package.json`.

## 2. Componentes Reaproveitáveis
- **Autenticação & Carteira:** `UsersProvider`, `api.jsx` (interceptor JWT), `/prop/get`.
- **Sessão & Roteamento:** `GamePage/index.jsx` (ou adaptador equivalente), `Routes/index.jsx`.
- **Infraestrutura Backend:** `XormStorage` (`User`, `Props`, `Walletlog`, `Session`), `Auth(true)` middleware.

## 3. Dependências Necessárias
- `pixi.js` (renderização 2D WebGL/Canvas para rolos, partículas, iluminação e animações fluidas) — a ser instalada apenas na Etapa 2/3 mediante aprovação.
- `@pixi/react` (opcional) ou wrapper React `useRef` + `PIXI.Application` (recomendado por menor acoplamento com React 18).

## 4. Arquitetura Proposta
Separar em camadas independentes:
- `src/Games/engines/pixi/` — Motor visual 2D (Stage, ReelContainer, ParticleSystem, WinOverlay).
- `src/Games/titles/golden-tiger/` — Assets originais SVG/Canvas, paleta, áudio Web Audio API e cena dedicada.
- `src/Games/adapters/` — Adaptador HTTP para o backend (sem lógica matemática no cliente).

## 5. Plano de Desenvolvimento do Piloto (`Golden Tiger`)
1. **Motor Backend:** Avaliar se `Golden Tiger` (grade `3×3`, 5 linhas, multiplicador 10× em tela cheia) será implementado como um módulo Go original em `server/game/slot/fivebet/goldentiger/` integrado à carteira `XormStorage` (preservando 100% dos jogos Slotopol existentes).
2. **Motor Visual PixiJS:** Cena oriental original (vermelho/ouro), tigre estilizado original, 7 símbolos exclusivos, animação de rolos 3×3 com desaceleração e partículas de vitória.
3. **Validação:** Testes Go de regra/saldo + validação visual no navegador em desktop e mobile.

## 6. Limitações Técnicas Identificadas
- O Slotopol atual possui 357 jogos pré-definidos, mas **não possui** um jogo nativo com a regra exata `3×3` + multiplicador de tela cheia do piloto `Golden Tiger`. Portanto, será necessário um módulo Go próprio no `server/` (sem alterar os jogos Slotopol existentes).
- `five-bet/package.json` usa `react-scripts 5.0.1`, exigindo `--legacy-peer-deps` na instalação de novos pacotes.

## 7. Riscos para Funcionalidades Existentes
- **Baixo risco:** Ao isolar o novo jogo em `server/game/slot/fivebet/` e `src/Games/titles/golden-tiger/`, nenhuma rota, tabela ou jogo existente do Slotopol será alterado.
