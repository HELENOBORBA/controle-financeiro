import React, { useId } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Props do DataToolbar. */
export interface DataToolbarProps {
  /** Título da seção. */
  title: string;
  /** Texto do botão primário. */
  primaryActionLabel?: string;
  /** Handler do botão primário. */
  onPrimaryAction?: () => void;
  /** Busca atual. */
  search: string;
  /** Atualiza busca. */
  onSearchChange: (_value: string) => void;
  /** Classe extra. */
  className?: string;
}

/** Toolbar com busca + ação primária. */
export function DataToolbar({ title, primaryActionLabel, onPrimaryAction, search, onSearchChange, className }: DataToolbarProps): React.ReactElement {
  const searchId = useId();

  return (
    <section className={cn("mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)} aria-label={`Ferramentas de ${title}`}>
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-72">
          <label htmlFor={searchId} className="sr-only">
            Pesquisa
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" focusable="false" />
          <Input
            id={searchId}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Pesquisar..."
            className="pl-9"
          />
        </div>

        {primaryActionLabel && onPrimaryAction ? (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-elegant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label={primaryActionLabel}
          >
            {primaryActionLabel}
          </button>
        ) : null}
      </div>
    </section>
  );
}