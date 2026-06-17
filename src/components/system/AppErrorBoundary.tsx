import React from "react";
import { Button } from "@/components/ui/button";
import { toUserMessage } from "@/lib/serviceUtils";

/** Props do AppErrorBoundary. */
export interface AppErrorBoundaryProps {
  /** Subárvore React protegida. */
  children: React.ReactNode;
}

/** Error Boundary global da aplicação. */
export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  { hasError: boolean; error: unknown; componentStack: string | null }
> {
  static getDerivedStateFromError(error: unknown): { hasError: boolean; error: unknown; componentStack: null } {
    return { hasError: true, error, componentStack: null };
  }

  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, componentStack: null };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    // log seguro (não vaza detalhes para UI em produção)
    console.error("AppErrorBoundary:", error, info?.componentStack);

    // Salva componentStack para diagnósticos; válido para dev
    try {
      this.setState({ componentStack: info?.componentStack ?? null });
    } catch {
      // ignore
    }
  }

  /** Reseta o boundary. */
  private handleReset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): React.ReactElement {
    if (!this.state.hasError) return <>{this.props.children}</>;

    const errorMessage = toUserMessage(this.state.error);
    const errorStack = (this.state.error as Error | null)?.stack ?? null;
    const componentStack = this.state.componentStack;

    return (
      <section role="alert" aria-live="assertive" className="mx-auto max-w-6xl px-4 py-6 md:py-10">
        <div className="glass-card rounded-lg p-6">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Ocorreu um erro</h1>
          <p className="mt-2 text-sm text-muted-foreground">{errorMessage}</p>

          {/* Mostrar detalhes adicionais em desenvolvimento para diagnóstico */}
          {process.env.NODE_ENV !== 'production' ? (
            <div className="mt-3 text-xs text-muted-foreground">
              {errorStack ? (
                <>
                  <strong>Stack:</strong>
                  <pre className="whitespace-pre-wrap">{errorStack}</pre>
                </>
              ) : null}

              {componentStack ? (
                <>
                  <strong>Component stack:</strong>
                  <pre className="whitespace-pre-wrap">{componentStack}</pre>
                </>
              ) : null}
            </div>
          ) : null}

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