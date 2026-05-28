## API

Este projeto é um frontend que consome a API do Supabase (PostgREST + Auth).

### Services (camada `src/services/`)
| função | params | retorno | erros | auth |
|---|---|---|---|---|
| `listFamilyMembers()` | — | `FamilyMember[]` | network, 403(42501), 42P01 | obrigatório |
| `getFamilyMember(id)` | `id: string` | `FamilyMember` | 404(PGRST116) | obrigatório |
| `createFamilyMember(input)` | `unknown` | `FamilyMember` | zod_invalid, 409(23505) | obrigatório |
| `updateFamilyMember(id,input)` | `id`, `unknown` | `FamilyMember` | 403, 404 | obrigatório |
| `deleteFamilyMember(id)` | `id` | `void` | 403, 404 | obrigatório |
| (idem) `FinancialAccount/Category/Transaction/Budget` | | | | |

### Edge Functions
N/A — Small Business sem Edge Functions.

### Tabelas e RLS
| tabela | colunas-chave | RLS |
|---|---|---|
| `profiles` | `id (pk=fk auth.users)` | usuário vê/atualiza o próprio profile |
| `user_roles` | `(user_id, role)` | somente admin gerencia; leitura para o próprio usuário |
| `family_members` | `id` | policies via `has_role(auth.uid(), ...)` |
| `financial_accounts` | `id` | policies via `has_role(auth.uid(), ...)` |
| `categories` | `id` | policies via `has_role(auth.uid(), ...)` |
| `transactions` | `id` | policies via `has_role(auth.uid(), ...)` |
| `budgets` | `id` | policies via `has_role(auth.uid(), ...)` |