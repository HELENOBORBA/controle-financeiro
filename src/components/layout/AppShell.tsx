import React, { useCallback, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutGrid, Users, Wallet, Tags, ArrowLeftRight, Target, LogOut, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { authService } from "@/services/authService";

/** Props do AppShell. */
export interface AppShellProps {
  /** Conteúdo da página. */
  children: React.ReactNode;
  /** Título curto. */
  title: string;
  /** Descrição opcional. */
  description?: string;
}

/** Shell com sidebar responsiva e header. */
export function AppShell({ children, title, description }: AppShellProps): React.ReactElement {
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const navigate = useNavigate();

  const items = useMemo(
    () => [
      { to: "/", label: "Dashboard", icon: LayoutGrid },
      { to: "/family-members", label: "FamilyMembers", icon: Users },
      { to: "/financial-accounts", label: "FinancialAccounts", icon: Wallet },
      { to: "/categories", label: "Categorias", icon: Tags },
      { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
      { to: "/budgets", label: "Budgets", icon: Target }
    ],
    []
  );

  const toggleMobile = useCallback(() => setMobileOpen((v) => !v), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const onLogout = useCallback(async () => {
    await authService.signOut();
    navigate("/auth", { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="flex min-h-dvh gap-6">
          <aside className="hidden w-64 shrink-0 md:block" aria-label="Navegação principal">
            <div className="sticky top-0 py-6">
              <div className="glass-card rounded-lg p-4">
                <p className="text-base font-semibold tracking-tight">
                  <span className="gradient-text">Finanças da Família</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Controle financeiro doméstico</p>
              </div>

              <nav aria-label="Seções" className="mt-4 space-y-1">
                {items.map((it) => (
                  <NavLink
                    key={it.to}
                    to={it.to}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2 rounded-md px-3 py-2 text-sm text-sidebar-foreground/90 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                        isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "bg-transparent"
                      )
                    }
                  >
                    <it.icon className="h-4 w-4" aria-hidden="true" focusable="false" />
                    <span>{it.label}</span>
                  </NavLink>
                ))}
              </nav>

              <div className="mt-4">
                <Button type="button" variant="outline" className="w-full justify-start" onClick={onLogout} aria-label="Sair da sessão atual">
                  <LogOut className="h-4 w-4" aria-hidden="true" focusable="false" />
                  <span className="ml-2">Sair</span>
                </Button>
              </div>
            </div>
          </aside>

          <div className="min-w-0 flex-1 py-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Você está em</p>
                <p className="truncate text-lg font-semibold text-foreground">{title}</p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="md:hidden"
                  onClick={toggleMobile}
                  aria-controls="app-sidebar"
                  aria-expanded={mobileOpen}
                  aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
                >
                  <Menu className="h-4 w-4" aria-hidden="true" focusable="false" />
                </Button>
              </div>
            </div>

            {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}

            <div className="mt-6">{children}</div>
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <div className="md:hidden">
          <button
            type="button"
            className="fixed inset-0 z-40 bg-background/60 backdrop-blur"
            onClick={closeMobile}
            aria-label="Fechar menu mobile"
          />
          <aside id="app-sidebar" className="fixed left-0 top-0 z-50 h-dvh w-80 bg-sidebar-background p-4 text-sidebar-foreground shadow-elegant">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold tracking-tight">Finanças da Família</p>
              <Button type="button" variant="ghost" size="icon" onClick={closeMobile} aria-label="Fechar menu">
                <ArrowLeftRight className="h-4 w-4 rotate-90" aria-hidden="true" focusable="false" />
              </Button>
            </div>

            <nav aria-label="Seções" className="mt-4 space-y-1">
              {items.map((it) => (
                <NavLink
                  key={it.to}
                  to={it.to}
                  onClick={closeMobile}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "bg-transparent"
                    )
                  }
                >
                  <it.icon className="h-4 w-4" aria-hidden="true" focusable="false" />
                  <span>{it.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="mt-4">
              <Button type="button" variant="outline" className="w-full justify-start" onClick={onLogout} aria-label="Sair da sessão atual">
                <LogOut className="h-4 w-4" aria-hidden="true" focusable="false" />
                <span className="ml-2">Sair</span>
              </Button>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
