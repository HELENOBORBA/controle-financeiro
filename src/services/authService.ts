import { supabase } from "@/integrations/supabase/client";
import { withRetry } from "@/lib/serviceUtils";

/** DTO mínimo de sessão para o app. */
export interface AppSessionDTO {
  /** ID do usuário. */
  userId: string;
  /** Email (pode ser null). */
  email: string | null;
}

/** Service de autenticação Supabase (isolado). */
export const authService = {
  /** Obtém a sessão atual. */
  async getSession(): Promise<AppSessionDTO | null> {
    return withRetry(async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      const user = data.session?.user;
      if (!user) return null;
      return { userId: user.id, email: user.email ?? null };
    });
  },

  /** Login com email/senha. */
  async signInWithPassword(email: string, password: string): Promise<void> {
    return withRetry(async () => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    });
  },

  /** Cadastro com email/senha. */
  async signUp(email: string, password: string): Promise<void> {
    return withRetry(async () => {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
    });
  },

  /** Envia email de recuperação de senha. */
  async resetPassword(email: string): Promise<void> {
    return withRetry(async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`
      });
      if (error) throw error;
    });
  },

  /** Atualiza senha do usuário após fluxo de recuperação. */
  async updatePassword(password: string): Promise<void> {
    return withRetry(async () => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
    });
  },

  /** Login com Google. */
  async signInWithGoogle(): Promise<void> {
    return withRetry(async () => {
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });
      if (error) throw error;
    });
  },

  /** Logout. */
  async signOut(): Promise<void> {
    return withRetry(async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    });
  }
};