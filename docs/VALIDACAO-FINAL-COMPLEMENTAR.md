# Relatório de Validação Final Complementar — TCC-PLATAFORMA

**Data:** 22/12/2026  
**Commits de referência:** `f98c93f`, `399e7f9`

---

## 1. Ambiente Utilizado
- **Backend:** Slotopol Go (`go run . web`) em `http://[::1]:8080` (SQLite pure-Go `modernc.org/sqlite`)
- **Frontend:** React 18 (`npm start`) na porta `3000` com `REACT_APP_API_URL=http://[::1]:8080`

## 2. Testes Aprovados

### 2.1 Persistência da Carteira Após Reinicialização
- **Conta:** `isoA_467605870@tcc.local` (`uid=7`)
- **Operação:** Abertura de sessão em `AGT/100 Jokers` e execução de giro (`/slot/spin`), resultando em saldo `1356`.
- **Reinicialização:** Processo do backend encerrado e reiniciado (`go run . web`).
- **Resultado:** Após novo `/signin` e `POST /prop/get`, o saldo retornado permaneceu **`1356`**.

### 2.2 Isolamento Entre Usuários
- **Contas:** `uid=7` (`isoA_467605870@tcc.local`) e `uid=8` (`isoB_...@tcc.local`).
- **Resultado:** Após giro do usuário A (`1356`), o saldo do usuário B permaneceu intacto em **`1000`**.
- **Acesso cruzado:** Tentativa do usuário A consultar `/prop/get` com `uid=8` retornou **`403 Forbidden`**.

### 2.3 Permissões Administrativas (401 e 403)
- Sem autenticação em `/admin/users`: **`401 Unauthorized`**.
- Usuário comum em `/admin/users`: **`403 Forbidden`**.

### 2.4 Histórico
- Registros persistidos validados na suíte automatizada (`go test -count=1 ./api/...`).

## 3. Testes Não Executados
- **Login administrativo com retorno `200`:** Não executado ao vivo pois não havia conta `ALadmin` previamente provisionada e a regra da etapa proíbe conceder privilégios administrativos apenas para teste.
- **Navegação interativa no navegador (`localhost:3000`):** Não executado em navegador automatizado nesta etapa (validado via `npm start`, `npm run build` e requisições HTTP diretas ao backend).

## 4. Problemas Encontrados e Correções
Nenhum defeito adicional encontrado durante esta validação complementar. Nenhuma alteração de código foi necessária.

## 5. Conclusão
A plataforma **TCC-PLATAFORMA** encontra-se consistente, com persistência comprovada após reinicialização, isolamento estrito entre usuários, proteção de endpoints e motor Slotopol operacional, pronta para apresentação acadêmica.
