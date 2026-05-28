import React, { useId } from "react";

/** Props do PageHeader. */
export interface PageHeaderProps {
  /** Título principal. */
  title: string;
  /** Descrição curta. */
  description?: string;
  /** Ações no header. */
  actions?: React.ReactNode;
}

/** Cabeçalho de página com h1 único e descrição associada. */
export function PageHeader({ title, description, actions }: PageHeaderProps): React.ReactElement {
  const descId = useId();
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold leading-tight tracking-tight md:text-4xl" aria-describedby={description ? descId : undefined}>
          {title}
        </h1>
        {description ? (
          <p id={descId} className="mt-2 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </header>
  );
}