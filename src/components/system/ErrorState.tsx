import React, { useCallback } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Props do ErrorState. */
export interface ErrorStateProps {
  /** Mensagem amigável. */
  message: string;
  /** Retry handler. */
  onRetry: () => void;
}

/** Estado de erro padrão com retry. */
export function ErrorState({ message, onRetry }: ErrorStateProps): React.ReactElement {
  const handle = useCallback(() => onRetry(), [onRetry]);

  return (
    <div role="alert" aria-live="assertive" className="rounded-lg border border-destructive bg-destructive/10 p-6">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" aria-hidden="true" focusable="false" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-destructive">Não foi possível carregar.</p>
          <p className="mt-1 text-sm text-muted-foreground">{message}</p>
          <div className="mt-4">
            <Button type="button" variant="outline" onClick={handle}>
              Recarregar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}