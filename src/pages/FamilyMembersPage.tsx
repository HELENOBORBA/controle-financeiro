import React, { useCallback, useMemo, useState } from "react";
import { Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageLayout } from "@/components/layout/PageLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataToolbar } from "@/components/data/DataToolbar";
import { EmptyState } from "@/components/system/EmptyState";
import { ErrorState } from "@/components/system/ErrorState";
import { LoadingState } from "@/components/system/LoadingState";
import { FamilyMemberForm } from "@/components/family-members/FamilyMemberForm";
import { FamilyMemberTable } from "@/components/family-members/FamilyMemberTable";
import { useFamilyMembers } from "@/hooks/useFamilyMembers";
import type { FamilyMember } from "@/lib/schemas";
import { toUserMessage } from "@/lib/serviceUtils";

/** Página CRUD de FamilyMembers. */
export default function FamilyMembersPage(): React.ReactElement {
  const { list, create, update, remove } = useFamilyMembers();
  const [search, setSearch] = useState<string>("");
  const [editing, setEditing] = useState<FamilyMember | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return list.data ?? [];
    return (list.data ?? []).filter((m) => m.name.toLowerCase().includes(q) || (m.email ?? "").toLowerCase().includes(q));
  }, [list.data, search]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const onEdit = useCallback((it: FamilyMember) => {
    setEditing(it);
    setShowForm(true);
  }, []);

  const onDelete = useCallback(
    async (id: string) => {
      await remove.mutateAsync(id);
    },
    [remove]
  );

  const onCancel = useCallback(() => setShowForm(false), []);
  const onSubmit = useCallback(
    async (values: unknown) => {
      if (editing) await update.mutateAsync({ id: editing.id, input: values });
      else await create.mutateAsync(values);
      setShowForm(false);
    },
    [create, editing, update]
  );

  return (
    <AppShell title="FamilyMembers" description="Cadastre membros e associe lançamentos a eles.">
      <PageLayout>
        <PageHeader title="FamilyMembers" description="Gerencie entidades FamilyMember da sua família." />

        <DataToolbar
          title="Lista"
          search={search}
          onSearchChange={setSearch}
          primaryActionLabel="Adicionar FamilyMember"
          onPrimaryAction={openCreate}
        />

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2">
            {list.isLoading ? (
              <LoadingState label="Carregando FamilyMembers..." />
            ) : list.isError ? (
              <ErrorState message={toUserMessage(list.error)} onRetry={() => void list.refetch()} />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Users}
                title={search.trim() ? "Nenhum resultado para os filtros." : "Nenhum FamilyMember encontrado."}
                description={search.trim() ? "Tente ajustar sua pesquisa." : "Comece adicionando um membro da família."}
                actionLabel={search.trim() ? "Limpar filtros" : "Adicionar FamilyMember"}
                onAction={() => (search.trim() ? setSearch("") : openCreate())}
              />
            ) : (
              <FamilyMemberTable items={filtered} onEdit={onEdit} onDelete={onDelete} />
            )}
          </section>

          <aside className="lg:col-span-1">
            {showForm ? (
              <div className="glass-card rounded-lg p-4">
                <h2 className="text-base font-semibold">{editing ? "Editar FamilyMember" : "Novo FamilyMember"}</h2>
                <div className="mt-4">
                  <FamilyMemberForm initial={editing} onSubmit={onSubmit as never} onCancel={onCancel} isSubmitting={create.isPending || update.isPending} />
                  {(create.isError || update.isError) ? (
                    <p className="mt-3 text-sm text-destructive">{toUserMessage(create.error ?? update.error)}</p>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="glass-card rounded-lg p-4">
                <h2 className="text-base font-semibold">Dica</h2>
                <p className="mt-2 text-sm text-muted-foreground">Associe lançamentos a um membro para entender hábitos de consumo por pessoa.</p>
                <div className="mt-4">
                  <button
                    type="button"
                    className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-elegant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    onClick={openCreate}
                    aria-label="Adicionar FamilyMember"
                  >
                    Adicionar FamilyMember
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