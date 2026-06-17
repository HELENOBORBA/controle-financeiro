import React from "react";
import type { FamilyMember } from "@/lib/schemas";
import { Button } from "@/components/ui/button";

/** Props da linha FamilyMember. */
export interface FamilyMemberRowProps {
  /** Registro. */
  item: FamilyMember;
  /** Editar. */
  onEdit: (_item: FamilyMember) => void;
  /** Remover. */
  onDelete: (_id: string) => void;
}

/** Linha memoizada de FamilyMember. */
export const FamilyMemberRow = React.memo(function FamilyMemberRow({ item, onEdit, onDelete }: FamilyMemberRowProps): React.ReactElement {
  return (
    <tr className="border-t border-border">
      <td className="px-4 py-3">{item.name}</td>
      <td className="px-4 py-3">{item.role}</td>
      <td className="px-4 py-3">{item.email ?? "—"}</td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onEdit(item)} aria-label={`Editar ${item.name}`}>
            Editar
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => onDelete(item.id)} aria-label={`Remover ${item.name}`}>
            Remover
          </Button>
        </div>
      </td>
    </tr>
  );
});