import React, { useCallback } from "react";
import type { FamilyMember } from "@/lib/schemas";
import { FamilyMemberRow } from "@/components/family-members/FamilyMemberRow";

/** Props da tabela de FamilyMember. */
export interface FamilyMemberTableProps {
  /** Registros filtrados. */
  items: FamilyMember[];
  /** Editar. */
  onEdit: (_item: FamilyMember) => void;
  /** Remover. */
  onDelete: (_id: string) => void;
}

/** Tabela de FamilyMember. */
export function FamilyMemberTable({ items, onEdit, onDelete }: FamilyMemberTableProps): React.ReactElement {
  const handleEdit = useCallback((it: FamilyMember) => onEdit(it), [onEdit]);
  const handleDelete = useCallback((id: string) => onDelete(id), [onDelete]);

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Nome</th>
            <th className="px-4 py-3 font-medium">Papel</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Ações</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <FamilyMemberRow key={it.id} item={it} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}