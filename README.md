# Finanças da Família (Web)

Aplicação web para controle financeiro doméstico (contas, categorias, lançamentos e orçamento), com autenticação Supabase e RLS.

## Requisitos
- Node.js 18 ou 20
- Projeto Supabase configurado (URL + ANON KEY)

## Setup
1) Copie `.env.example` para `.env` e preencha:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

2) Rode migrations no Supabase:
- `supabase/migrations/*_setup_schema.sql`

3) Instale e rode: