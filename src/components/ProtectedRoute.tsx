import React, { useCallback } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSession } from "@/hooks/useSession";
import { Button } from "@/components/ui/button";

/** Props do ProtectedRoute. */
export interface ProtectedRouteProps {
  /** Elementos protegidos. */
  children: React.ReactNode;
}

/**
 * Converte um erro desconhecido para uma mensagem de erro legível pelo usuário.
 * Em um ambiente de produção, erros devem ser logados em um serviço de monitoramento.
 * @param error - O objeto de erro capturado, de tipo `unknown`.
 * @returns Uma string contendo uma mensagem de erro acionável.
 */
function toUserMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string" && error.trim() !== "") {
    return error;
  }
  // Log do erro para depuração em desenvolvimento
  console.error("Erro não identificado em ProtectedRoute:", error);
  return "Ocorreu um erro inesperado ao verificar sua autenticação. Por favor, verifique sua conexão com a internet e tente novamente.";
}

/** Protege rotas exigindo sessão válida do Supabase. */
export function ProtectedRoute({ children }: ProtectedRouteProps): React.ReactElement {
  const location = useLocation();
  const { session, isLoading, isError, error, refetch } = useSession();

  const onRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
        <div role="status" aria-live="polite" className="rounded-md border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Validando sessão...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
        <div role="alert" aria-live="assertive" aria-labelledby="protected-route-error-title" className="rounded-md border border-destructive bg-destructive/10 p-4">
          <p id="protected-route-error-title" className="text-sm font-medium text-destructive">
            Não foi possível validar a sessão.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{toUserMessage(error)}</p>
          <div className="mt-4">
            <Button type="button" variant="outline" onClick={onRetry} aria-label="Tentar validar a sessão novamente">
              Tentar novamente
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
