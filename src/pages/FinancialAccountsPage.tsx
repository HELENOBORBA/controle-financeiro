import React, { useCallback, useMemo, useState } from "react";
import { Wallet } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageLayout } from "@/components/layout/PageLayout";
import { PageHeader } from "@/components/layout/PageHeader";

import { DataToolbar } from "@/components/data/DataToolbar";
import { EmptyState } from "@/components/system/EmptyState";
import { ErrorState } from "@/components/system/ErrorState";
import { LoadingState } from "@/components/system/LoadingState";

import { FinancialAccountForm } from "@/components/financial-accounts/FinancialAccountForm";
import { FinancialAccountTable } from "@/components/financial-accounts/FinancialAccountTable";

import { useFinancialAccounts } from "@/hooks/useFinancialAccounts";

import type { FinancialAccount } from "@/lib/schemas";
import { toUserMessage } from "@/lib/serviceUtils";

export default function FinancialAccountsPage(): React.ReactElement {
  const { list, create, update, remove } = useFinancialAccounts();

  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<FinancialAccount | null>(null);
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return list.data ?? [];

    return (list.data ?? []).filter(
      (acc) =>
        acc.name.toLowerCase().includes(q) ||
        acc.type.toLowerCase().includes(q)
    );
  }, [list.data, search]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const onEdit = useCallback((it: FinancialAccount) => {
    setEditing(it);
    setShowForm(true);
  }, []);

  const onDelete = useCallback(
    async (id: string) => {
      await remove.mutateAsync(id);
    },
    [remove]
  );

  const onCancel = useCallback(() => {
    setShowForm(false);
  }, []);

  const onSubmit = useCallback(
    async (values: unknown) => {
      if (editing) {
        await update.mutateAsync({
          id: editing.id,
          input: values
        });
      } else {
        await create.mutateAsync(values);
      }

      setShowForm(false);
    },
    [editing, create, update]
  );

  return (
    <AppShell
      title="Contas Financeiras"
      description="Gerencie contas bancárias, cartões e caixa."
    >
      <PageLayout>
        <PageHeader
          title="Contas Financeiras"
          description="Gerencie as contas utilizadas nos lançamentos."
        />

        <DataToolbar
          title="Lista"
          search={search}
          onSearchChange={setSearch}
          primaryActionLabel="Adicionar Conta"
          onPrimaryAction={openCreate}
        />

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2">

            {list.isLoading ? (
              <LoadingState label="Carregando contas..." />
            ) : list.isError ? (
              <ErrorState
                message={toUserMessage(list.error)}
                onRetry={() => void list.refetch()}
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="Nenhuma conta encontrada"
                description="Crie sua primeira conta financeira."
                actionLabel="Adicionar Conta"
                onAction={openCreate}
              />
            ) : (
              <FinancialAccountTable
                items={filtered}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            )}

          </section>

          <aside className="lg:col-span-1">

            {showForm ? (
              <div className="glass-card rounded-lg p-4">

                <h2 className="text-base font-semibold">
                  {editing
                    ? "Editar Conta"
                    : "Nova Conta"}
                </h2>

                <div className="mt-4">

                  <FinancialAccountForm
                    initial={editing}
                    onSubmit={onSubmit as never}
                    onCancel={onCancel}
                    isSubmitting={
                      create.isPending ||
                      update.isPending
                    }
                  />

                  {(create.isError || update.isError) && (
                    <p className="mt-3 text-sm text-destructive">
                      {toUserMessage(
                        create.error ?? update.error
                      )}
                    </p>
                  )}

                </div>
              </div>
            ) : (
              <div className="glass-card rounded-lg p-4">

                <h2 className="text-base font-semibold">
                  Dica
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  Cadastre suas contas antes de registrar
                  receitas e despesas.
                </p>

                <div className="mt-4">

                  <button
                    type="button"
                    className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
                    onClick={openCreate}
                  >
                    Adicionar Conta
                  </button>

                </div>

              </div>
            )}

          </aside>
        </div>
      </PageLayout>
    </AppShell>
  );
}
