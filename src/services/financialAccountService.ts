import { supabase } from "@/integrations/supabase/client";
import {
  FinancialAccountInsertSchema,
  FinancialAccountUpdateSchema,
  type FinancialAccount
} from "@/lib/schemas";
import { withRetry } from "@/lib/serviceUtils";

/** Lista todas as contas financeiras. */
export async function listFinancialAccounts(): Promise<FinancialAccount[]> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from("financial_accounts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data ?? []) as FinancialAccount[];
  });
}

/** Busca uma conta financeira por ID. */
export async function getFinancialAccount(
  id: string
): Promise<FinancialAccount> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from("financial_accounts")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;

    return data as FinancialAccount;
  });
}

/** Cria uma nova conta financeira. */
export async function createFinancialAccount(
  input: unknown
): Promise<FinancialAccount> {
  const parsed = FinancialAccountInsertSchema.parse(input);

  return withRetry(async () => {
    const { data: auth, error: authErr } =
      await supabase.auth.getUser();

    if (authErr) throw authErr;

    const payload = {
      ...parsed,
      user_id: auth.user?.id ?? null
    };

    const { data, error } = await supabase
      .from("financial_accounts")
      .insert(payload)
      .select()
      .single();

    if (error) throw error;

    return data as FinancialAccount;
  });
}

/** Atualiza uma conta financeira. */
export async function updateFinancialAccount(
  id: string,
  input: unknown
): Promise<FinancialAccount> {
  const parsed = FinancialAccountUpdateSchema.parse(input);

  return withRetry(async () => {
    const { data, error } = await supabase
      .from("financial_accounts")
      .update(parsed)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data as FinancialAccount;
  });
}

/** Remove uma conta financeira. */
export async function deleteFinancialAccount(
  id: string
): Promise<void> {
  return withRetry(async () => {
    const { error } = await supabase
      .from("financial_accounts")
      .delete()
      .eq("id", id);

    if (error) throw error;
  });
}
