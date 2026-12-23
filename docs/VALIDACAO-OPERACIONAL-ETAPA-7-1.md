# Relatório de Validação Operacional Complementar — Etapa 7.1

**Data:** 22/12/2026  
**Commits de referência:** `961aa45`, `50be142`

---

## 1. Estado Inicial do Git
Repositório em `main`, sincronizado com `origin/main` antes do início da Etapa 7.1.

## 2. Commits Encontrados
`50be142`, `961aa45`, `9749d9e`, `d614628`, `406d34b`, `3cc3ff9`, `2d43761`, `99f4ae4`, `ffe7924`, `584de53`, `3298317`, `04f0735`.

## 3. Ambiente Utilizado
- **OS:** Windows (amd64)
- **Go:** `go1.27.5`
- **Node.js / npm:** `v26.13.0` / `11.20.0`

## 4. Comandos Executados
- Backend: `cd server && go run . web`
- Frontend: `cd five-bet && $env:REACT_APP_API_URL="http://[::1]:8080"; $env:BROWSER="none"; npm start`
- Testes E2E via `Invoke-RestMethod` contra `http://[::1]:8080`

## 5. Inicialização do Backend
- **Porta:** `[::1]:8080` (IPv6 localhost). Observação: um processo Apache local ocupava `127.0.0.1:8080` (IPv4), portanto o acesso direto ao Slotopol foi validado em `http://[::1]:8080`.
- **Header:** `Server: slotopol/ (windows; amd64)`.

## 6. Inicialização do Frontend
- Iniciado na porta `3000` com `REACT_APP_API_URL=http://[::1]:8080`.

## 7. Testes de Autenticação (Ao Vivo)
- `POST /signup`: Usuário de teste criado com sucesso (`uid=4`, `uid=5`).
- `POST /signin`: Retornou JWT `access` válido (175 caracteres) e `uid`.
- `GET /game/list` sem token: Retornou `401 Unauthorized`.

## 8. Testes da Carteira Virtual (Ao Vivo)
- Saldo inicial retornado na abertura de sessão: `1000` créditos virtuais.
- Após execução de giro (`/slot/spin`): saldo atualizado atomicamente para `900` créditos no servidor.

## 9. Testes do Catálogo (Ao Vivo)
- `GET /game/list?inc=all&exc=keno&sort=true` autenticado: Retornou **357 jogos** reais do motor Slotopol.

## 10. Jogo Efetivamente Executado
- **Nome:** `100 Jokers`
- **Provedor:** `AGT`
- **Alias:** `AGT/100 Jokers`
- **Endpoints:** `POST /game/new` (`gid=1`) e `POST /slot/spin`
- **Resultado:** Saldo inicial `1000` → Saldo após giro `900`.

## 11. Testes Administrativos (Ao Vivo + Automatizado)
- `GET /admin/users` com usuário comum (`uid=4`): Retornou **`403 Forbidden`**.
- `TestAdminPermissions` (`go test -v -run TestAdminPermissions ./api/...`): **Passou**.

## 12. Testes de Segurança
- CORS validado (`Access-Control-Allow-Origin: http://localhost:3000`).
- Rotas privadas protegidas por JWT (`401` sem token) e endpoints admin protegidos por `ALadmin` (`403` para usuário comum).

## 13. Problemas Encontrados
1. **Conflito de porta IPv4 vs IPv6:** Apache local em `127.0.0.1:8080` enquanto Slotopol escuta em `[::1]:8080`.
2. **Filtro `exc` vazio em `/game/list`:** Chamar `/game/list?inc=all&sort=true` sem `exc` retornava `{"what":"filter with name '' does not recognized","code":75}`.
3. **Alias no `Casino/index.jsx`:** `gameItem.aliases` vinha nulo em `/game/list`; o formato aceito por `/game/new` é `prov/name` (ex.: `AGT/100 Jokers`).

## 14. Correções Realizadas
- `five-bet/src/Services/casinoApi.js`: Adicionado `exc: 'keno'` em `listGames`.
- `five-bet/src/Pages/Casino/index.jsx`: Alterado `alias` para `` `${gameItem.prov}/${gameItem.name}` ``.

## 15. Testes Aprovados
- `POST /signup`, `POST /signin`, `GET /game/list?inc=all&exc=keno&sort=true` (357 jogos), `POST /game/new` (`AGT/100 Jokers`), `POST /slot/spin` (`1000 -> 900`), `GET /admin/users` (`403` para usuário comum), `go test -count=1 ./util/... ./parmath/... ./api/...`, `CI=false npm run build`.

## 16. Testes Reprovados
- Nenhum após as correções aplicadas.

## 17. Testes Não Executados
- Navegação interativa em navegador headless (a validação E2E foi executada diretamente via HTTP/JSON contra o backend ativo e build/start do frontend).

## 18. Limitações Restantes
- Em máquinas com Apache/IIS na porta `8080` IPv4, configurar `REACT_APP_API_URL=http://[::1]:8080` no `.env` do frontend.
