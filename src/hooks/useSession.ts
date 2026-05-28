import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { authService } from "@/services/authService";

/** Retorno do hook useSession. */
export interface UseSessionResult {
  /** Sessão atual (ou null). */
  session: { userId: string; email: string | null } | null;
  /** Carregando. */
  isLoading: boolean;
  /** Erro. */
  isError: boolean;
  /** Mensagem amigável. */
  error: string | null;
  /** Recarregar. */
  refetch: () => void;
}

/** Consulta a sessão atual via Supabase Auth. */
export function useSession(): UseSessionResult {
  const q: UseQueryResult<{ userId: string; email: string | null } | null, Error> = useQuery({
    queryKey: ["auth", "session"],
    queryFn: authService.getSession,
    staleTime: 15_000,
    retry: 2
  });

  return {
    session: q.data ?? null,
    isLoading: q.isLoading,
    isError: q.isError,
    error: q.isError ? q.error.message : null,
    refetch: () => void q.refetch()
  };
}