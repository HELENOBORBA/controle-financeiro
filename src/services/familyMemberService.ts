import { supabase } from "@/integrations/supabase/client";
import { FamilyMemberInsertSchema, FamilyMemberUpdateSchema, type FamilyMember } from "@/lib/schemas";
import { withRetry } from "@/lib/serviceUtils";

/** Lista todos os registros de FamilyMember ordenados por created_at desc. */
export async function listFamilyMembers(): Promise<FamilyMember[]> {
  return withRetry(async () => {
    const { data, error } = await supabase.from("family_members").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as FamilyMember[];
  });
}

/** Busca um FamilyMember pelo id; lança PGRST116 se não existir. */
export async function getFamilyMember(id: string): Promise<FamilyMember> {
  return withRetry(async () => {
    const { data, error } = await supabase.from("family_members").select("*").eq("id", id).single();
    if (error) throw error;
    return data as FamilyMember;
  });
}

/** Cria um FamilyMember; user_id injetado via auth.uid() — nunca aceito do cliente. */
export async function createFamilyMember(input: unknown): Promise<FamilyMember> {
  const parsed = FamilyMemberInsertSchema.parse(input);
  return withRetry(async () => {
    const { data: auth, error: authErr } = await supabase.auth.getUser();
    if (authErr) throw authErr;
    const payload = { ...parsed, user_id: auth.user?.id ?? null };
    const { data, error } = await supabase.from("family_members").insert(payload).select().single();
    if (error) throw error;
    return data as FamilyMember;
  });
}

/** Atualiza um FamilyMember; campos controlados nunca enviados. */
export async function updateFamilyMember(id: string, input: unknown): Promise<FamilyMember> {
  const parsed = FamilyMemberUpdateSchema.parse(input);
  return withRetry(async () => {
    const { data, error } = await supabase.from("family_members").update(parsed).eq("id", id).select().single();
    if (error) throw error;
    return data as FamilyMember;
  });
}

/** Remove um FamilyMember pelo id. */
export async function deleteFamilyMember(id: string): Promise<void> {
  return withRetry(async () => {
    const { error } = await supabase.from("family_members").delete().eq("id", id);
    if (error) throw error;
  });
}