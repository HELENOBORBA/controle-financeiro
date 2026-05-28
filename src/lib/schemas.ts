import { z } from "zod";

/** Role de aplicação para RBAC mínimo. */
export type AppRole = "admin" | "user";

/** Entidade Profile (1:1 com auth.users). */
export interface Profile {
  /** ID do usuário (auth.users.id). */
  id: string;
  /** Nome exibido. */
  full_name: string | null;
  /** Avatar URL. */
  avatar_url: string | null;
  /** Criado em. */
  created_at: string;
  /** Atualizado em. */
  updated_at: string;
}

/** Entidade FamilyMember (membro da família). */
export interface FamilyMember {
  /** PK. */
  id: string;
  /** Nome do membro. */
  name: string;
  /** Papel na família. */
  role: "parent" | "child" | "spouse" | "other";
  /** Email opcional. */
  email: string | null;
  /** Controlado: user_id (dono lógico). */
  user_id: string;
  /** Criado em. */
  created_at: string;
  /** Atualizado em. */
  updated_at: string;
}

/** Entidade FinancialAccount (conta financeira). */
export interface FinancialAccount {
  /** PK. */
  id: string;
  /** Nome da conta. */
  name: string;
  /** Tipo da conta. */
  type: "checking" | "savings" | "credit_card" | "cash";
  /** Saldo inicial. */
  initial_balance: number;
  /** Saldo atual. */
  current_balance: number;
  /** Controlado: user_id. */
  user_id: string;
  /** Criado em. */
  created_at: string;
  /** Atualizado em. */
  updated_at: string;
}

/** Entidade Category (categoria de receita/despesa). */
export interface Category {
  /** PK. */
  id: string;
  /** Nome da categoria. */
  name: string;
  /** Tipo (receita/despesa). */
  kind: "income" | "expense";
  /** Cor em #RRGGBB. */
  color: string;
  /** Controlado: user_id. */
  user_id: string;
  /** Criado em. */
  created_at: string;
  /** Atualizado em. */
  updated_at: string;
}

/** Entidade Transaction (lançamento financeiro). */
export interface Transaction {
  /** PK. */
  id: string;
  /** FK conta. */
  account_id: string;
  /** FK categoria. */
  category_id: string;
  /** FK membro opcional. */
  member_id: string | null;
  /** Tipo do lançamento. */
  type: "income" | "expense" | "transfer";
  /** Valor (>0). */
  amount: number;
  /** Data/hora do evento (ISO). */
  occurred_at: string;
  /** Descrição opcional. */
  description: string | null;
  /** Controlado: user_id. */
  user_id: string;
  /** Criado em. */
  created_at: string;
  /** Atualizado em. */
  updated_at: string;
}

/** Entidade Budget (orçamento mensal por categoria). */
export interface Budget {
  /** PK. */
  id: string;
  /** FK categoria. */
  category_id: string;
  /** Mês referência (YYYY-MM-01). */
  reference_month: string;
  /** Valor planejado. */
  planned_amount: number;
  /** Valor realizado (atualizado por agregação ou manual). */
  actual_amount: number;
  /** Controlado: user_id. */
  user_id: string;
  /** Criado em. */
  created_at: string;
  /** Atualizado em. */
  updated_at: string;
}

const colorHex = /^#([0-9a-fA-F]{6})$/;
const referenceMonth = /^\d{4}-\d{2}-01$/;

/** Schema de criação de FamilyMember (campos não-controlados). */
export const FamilyMemberInsertSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres.").max(80, "Nome deve ter no máximo 80 caracteres."),
  role: z.enum(["parent", "child", "spouse", "other"], { message: "Papel do membro inválido." }),
  email: z.string().email("Email inválido.").optional().or(z.literal("")).transform((v) => (v ? v : undefined))
});

/** Schema de atualização de FamilyMember (parcial). */
export const FamilyMemberUpdateSchema = FamilyMemberInsertSchema.partial();

/** Schema de criação de FinancialAccount (campos não-controlados). */
export const FinancialAccountInsertSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres.").max(80, "Nome deve ter no máximo 80 caracteres."),
  type: z.enum(["checking", "savings", "credit_card", "cash"], { message: "Tipo de conta inválido." }),
  initial_balance: z.coerce.number().min(0, "Saldo inicial deve ser maior ou igual a 0."),
  current_balance: z.coerce.number().min(0, "Saldo atual deve ser maior ou igual a 0.")
});

/** Schema de atualização de FinancialAccount (parcial). */
export const FinancialAccountUpdateSchema = FinancialAccountInsertSchema.partial();

/** Schema de criação de Category (campos não-controlados). */
export const CategoryInsertSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres.").max(60, "Nome deve ter no máximo 60 caracteres."),
  kind: z.enum(["income", "expense"], { message: "Tipo de categoria inválido." }),
  color: z.string().regex(colorHex, "Cor deve estar no formato #RRGGBB.")
});

/** Schema de atualização de Category (parcial). */
export const CategoryUpdateSchema = CategoryInsertSchema.partial();

/** Schema de criação de Transaction (campos não-controlados). */
export const TransactionInsertSchema = z.object({
  account_id: z.string().uuid("Conta é obrigatória."),
  category_id: z.string().uuid("Categoria é obrigatória."),
  member_id: z.string().uuid("Membro inválido.").optional().nullable(),
  type: z.enum(["income", "expense", "transfer"], { message: "Tipo de lançamento inválido." }),
  amount: z.coerce.number().gt(0, "Valor deve ser maior que 0."),
  occurred_at: z.string().datetime({ message: "Data/hora inválida." }),
  description: z.string().max(240, "Descrição deve ter no máximo 240 caracteres.").optional().nullable()
});

/** Schema de atualização de Transaction (parcial). */
export const TransactionUpdateSchema = TransactionInsertSchema.partial();

/** Schema de criação de Budget (campos não-controlados). */
export const BudgetInsertSchema = z.object({
  category_id: z.string().uuid("Categoria é obrigatória."),
  reference_month: z.string().regex(referenceMonth, "Mês de referência deve ser YYYY-MM-01."),
  planned_amount: z.coerce.number().min(0, "Valor planejado deve ser maior ou igual a 0.")
});

/** Schema de atualização de Budget (parcial). */
export const BudgetUpdateSchema = BudgetInsertSchema.partial();