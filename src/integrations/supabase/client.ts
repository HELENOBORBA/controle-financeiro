import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv } from "@/lib/env";

/** Singleton do cliente Supabase (Auth + PostgREST). */
let _client: SupabaseClient | null = null;

/** Obtém o cliente Supabase singleton. */
export function getSupabaseClient(): SupabaseClient {
  if (_client) return _client;
  const { supabaseUrl, supabaseAnonKey } = getEnv();
  _client = createClient(supabaseUrl, supabaseAnonKey);
  return _client;
}

/** Export compatível com os services (evita recriar client). */
export const supabase = getSupabaseClient();