/** Carrega variáveis de ambiente do Vite de forma fail-fast. */
export function getEnv(): { supabaseUrl: string; supabaseAnonKey: string; appEnv: string } {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const appEnv = (import.meta.env.VITE_APP_ENV as string | undefined) ?? "development";

  if (!supabaseUrl) throw new Error("VITE_SUPABASE_URL não definido.");
  if (!supabaseAnonKey) throw new Error("VITE_SUPABASE_ANON_KEY não definido.");

  return { supabaseUrl, supabaseAnonKey, appEnv };
}