import React from "react";
import { Button } from "@/components/ui/button";
import { toUserMessage } from "@/lib/serviceUtils";

/** Props do AppErrorBoundary. */
export interface AppErrorBoundaryProps {
  /** Subárvore React protegida. */
  children: React.ReactNode;
}

/** Error Boundary global da aplicação. */
export class AppErrorBoundary extends React.Component<AppErrorBoundaryProps, { hasError: boolean; error: unknown }> {
  static getDerivedStateFromError(error: unknown): { hasError: boolean; error: unknown } {
    return { hasError: true, error };
  }

  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  componentDidCatch(error: unknown): void {
    // log seguro (sem vazar detalhes para UI)
    // eslint-disable-next-line no-console
    console.error("AppErrorBoundary:", error);
  }

  /** Reseta o boundary. */
  private handleReset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): React.ReactElement {
    if (!this.state.hasError) return <>{this.props.children}</>;
    return (
      <section role="alert" aria-live="assertive" className="mx-auto max-w-6xl px-4 py-6 md:py-10">
        <div className="glass-card rounded-lg p-6">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Ocorreu um erro</h1>
          <p className="mt-2 text-sm text-muted-foreground">{toUserMessage(this.state.error)}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button type="button" onClick={this.handleReset}>
              Tentar novamente
            </Button>
            <Button type="button" variant="outline" onClick={() => (window.location.href = "/")}>
              Ir para o início
            </Button>
          </div>
        </div>
      </section>
    );
  }
}