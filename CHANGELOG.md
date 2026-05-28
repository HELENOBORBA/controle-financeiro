# Changelog

Todos os cambios relevantes para este projeto serão documentados neste ficheiro.

## [0.1.0] - 2026-05-28

### Adicionado
- Autenticação Supabase (email e Google) com rotas protegidas.
- Shell da aplicação com Sidebar, Header e layout responsivo.
- CRUD completo para: FamilyMember, FinancialAccount, Categoria, Transaction e Budget.
- Dashboard com KPIs (mês atual vs mês anterior) e lista de atividades recentes.
- RLS + RBAC mínimo via `public.user_roles` e `public.has_role()` em todas as entidades de negócio.
- Camada `src/services/` com validação Zod e normalização de erros.
- Testes unitários (Vitest) para todos os services + testes de páginas/componentes + E2E smoke/auth flow (Playwright).
- Docker multi-stage (build Node + Nginx) com fallback SPA.