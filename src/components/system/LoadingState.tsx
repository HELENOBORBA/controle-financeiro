import { Loader2 } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";

/** Props do componente LoadingState. */
export interface LoadingStateProps {
  /** Texto anunciado durante o carregamento. */
  label: string;
  /** Classe extra opcional. */
  className?: string;
}

/** Exibe um estado de carregamento acessível com spinner. */
export function LoadingState({ label, className }: LoadingStateProps): React.ReactElement {
  return (
    <div className={cn("flex items-center gap-3 rounded-md border border-border bg-card p-4", className)} role="status" aria-live="polite">
      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-label={label} />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}