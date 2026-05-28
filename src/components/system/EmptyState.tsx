import type { LucideIcon } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";

/** Props do EmptyState. */
export interface EmptyStateProps {
  /** Ícone decorativo. */
  icon: LucideIcon;
  /** Título. */
  title: string;
  /** Descrição opcional. */
  description?: string;
  /** Label do CTA. */
  actionLabel?: string;
  /** Handler do CTA. */
  onAction?: () => void;
}

/** Estado vazio padrão com CTA. */
export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps): React.ReactElement {
  return (
    <div className="glass-card rounded-lg p-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
        <Icon className="h-6 w-6 text-secondary-foreground" aria-hidden="true" focusable="false" />
      </div>
      <h2 className="mt-4 text-lg font-semibold tracking-tight">{title}</h2>
      {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
      {actionLabel && onAction ? (
        <div className="mt-6">
          <Button type="button" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}