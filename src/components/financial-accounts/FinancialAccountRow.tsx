import React from "react";
import type { FinancialAccount } from "@/lib/schemas";
import { Button } from "@/components/ui/button";

export interface FinancialAccountRowProps {
  item: FinancialAccount;
  onEdit: (_item: FinancialAccount) => void;
  onDelete: (_id: string) => void;
}

export const FinancialAccountRow = React.memo(
function FinancialAccountRow({
  item,
  onEdit,
  onDelete
}: FinancialAccountRowProps): React.ReactElement {

  return (
    <tr className="border-t border-border">
      <td className="px-4 py-3">{item.name}</td>

      <td className="px-4 py-3">
        {item.type}
      </td>

      <td className="px-4 py-3">
        R$ {Number(item.initial_balance).toFixed(2)}
      </td>

      <td className="px-4 py-3">
        R$ {Number(item.current_balance).toFixed(2)}
      </td>

      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-2">

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEdit(item)}
          >
            Editar
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onDelete(item.id)}
          >
            Remover
          </Button>

        </div>
      </td>
    </tr>
  );
});
