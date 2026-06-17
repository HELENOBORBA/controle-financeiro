import React, { useCallback } from "react";
import type { FinancialAccount } from "@/lib/schemas";
import { FinancialAccountRow } from "@/components/financial-accounts/FinancialAccountRow";

export interface FinancialAccountTableProps {
  items: FinancialAccount[];
  onEdit: (_item: FinancialAccount) => void;
  onDelete: (_id: string) => void;
}

export function FinancialAccountTable({
  items,
  onEdit,
  onDelete
}: FinancialAccountTableProps): React.ReactElement {

  const handleEdit = useCallback(
    (it: FinancialAccount) => onEdit(it),
    [onEdit]
  );

  const handleDelete = useCallback(
    (id: string) => onDelete(id),
    [onDelete]
  );

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[900px] text-left text-sm">

        <thead className="bg-muted">
          <tr>
            <th className="px-4 py-3 font-medium">
              Nome
            </th>

            <th className="px-4 py-3 font-medium">
              Tipo
            </th>

            <th className="px-4 py-3 font-medium">
              Saldo Inicial
            </th>

            <th className="px-4 py-3 font-medium">
              Saldo Atual
            </th>

            <th className="px-4 py-3 font-medium">
              Ações
            </th>
          </tr>
        </thead>

        <tbody>
          {items.map((it) => (
            <FinancialAccountRow
              key={it.id}
              item={it}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </tbody>

      </table>
    </div>
  );
}
