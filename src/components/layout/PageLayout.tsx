import React from "react";

/** Props do PageLayout. */
export interface PageLayoutProps {
  /** Conteúdo. */
  children: React.ReactNode;
}

/** Layout padrão com main único e container. */
export function PageLayout({ children }: PageLayoutProps): React.ReactElement {
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">
      {children}
    </main>
  );
}