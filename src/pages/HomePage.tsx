import React from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageLayout } from "@/components/layout/PageLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { EmptyState } from "@/components/system/EmptyState";
import { ErrorState } from "@/components/system/ErrorState";
import { LoadingState } from "@/components/system/LoadingState";
import { dashboardService } from "@/services/dashboardService";
import { Activity } from "lucide-react";
import { toUserMessage } from "@/lib/serviceUtils";

/** Dashboard principal. */
export default function HomePage(): React.ReactElement {
  const kpisQ = useQuery({
    queryKey: ["dashboard", "kpis"],
    queryFn: dashboardService.getKpis,
    staleTime: 30_000,
    retry: 3
  });

  const activityQ = useQuery({
    queryKey: ["dashboard", "recentActivity"],
    queryFn: dashboardService.getRecentActivity,
    staleTime: 15_000,
    retry: 3
  });

  return (
    <AppShell title="Dashboard" description="Visão geral do mês e atividades recentes.">
      <PageLayout>
        <PageHeader title="Dashboard" description="Acompanhe receitas, despesas e saldo da família." />

        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpisQ.isLoading ? (
            <>
              {["k1", "k2", "k3", "k4"].map((k) => (
                <Card key={k} className="glass-card">
                  <CardHeader>
                    <CardTitle className="text-sm">Carregando...</CardTitle>
                    <CardDescription>—</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-6 w-32 animate-pulse rounded bg-muted" role="status" aria-live="polite" />
                  </CardContent>
                </Card>
              ))}
            </>
          ) : kpisQ.isError ? (
            <div className="lg:col-span-4">
              <ErrorState message={toUserMessage(kpisQ.error)} onRetry={() => void kpisQ.refetch()} />
            </div>
          ) : (
            <>
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-sm">Saldo total</CardTitle>
                  <CardDescription>Somatório das contas</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">R$ {(kpisQ.data?.totalBalance ?? 0).toFixed(2)}</p>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-sm">Receitas (mês)</CardTitle>
                  <CardDescription>Delta: R$ {(kpisQ.data?.incomeDelta ?? 0).toFixed(2)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">R$ {(kpisQ.data?.incomeThisMonth ?? 0).toFixed(2)}</p>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-sm">Despesas (mês)</CardTitle>
                  <CardDescription>Delta: R$ {(kpisQ.data?.expenseDelta ?? 0).toFixed(2)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">R$ {(kpisQ.data?.expenseThisMonth ?? 0).toFixed(2)}</p>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-sm">Resultado (mês)</CardTitle>
                  <CardDescription>Delta: R$ {(kpisQ.data?.netDelta ?? 0).toFixed(2)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">R$ {(kpisQ.data?.netThisMonth ?? 0).toFixed(2)}</p>
                </CardContent>
              </Card>
            </>
          )}
        </section>

        <section className="mt-10">
          <h2 className="text-base font-semibold">Atividade recente</h2>

          <div className="mt-4">
            {activityQ.isLoading ? (
              <LoadingState label="Carregando atividades..." />
            ) : activityQ.isError ? (
              <ErrorState message={toUserMessage(activityQ.error)} onRetry={() => void activityQ.refetch()} />
            ) : (activityQ.data?.length ?? 0) === 0 ? (
              <EmptyState
                icon={Activity}
                title="Nenhuma atividade recente encontrada."
                description="Crie seu primeiro lançamento para começar."
                actionLabel="Criar um lançamento"
                onAction={() => {
                  window.location.href = "/transactions";
                }}
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Tipo</th>
                      <th className="px-4 py-3 font-medium">Detalhe</th>
                      <th className="px-4 py-3 font-medium">Quando</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activityQ.data ?? []).map((a) => (
                      <tr key={`${a.kind}-${a.occurredAt}`} className="border-t border-border">
                        <td className="px-4 py-3">{a.kind}</td>
                        <td className="px-4 py-3">{a.label}</td>
                        <td className="px-4 py-3">{new Date(a.occurredAt).toLocaleString("pt-BR")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </PageLayout>
    </AppShell>
  );
}
