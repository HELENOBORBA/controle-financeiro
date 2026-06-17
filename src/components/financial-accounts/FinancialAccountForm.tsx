import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  FinancialAccountInsertSchema,
  type FinancialAccount
} from "@/lib/schemas";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { z } from "zod";

type Values = z.infer<typeof FinancialAccountInsertSchema>;

export interface FinancialAccountFormProps {
  initial?: FinancialAccount | null;
  onSubmit: (_values: Values) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function FinancialAccountForm({
  initial,
  onSubmit,
  onCancel,
  isSubmitting
}: FinancialAccountFormProps): React.ReactElement {

  const form = useForm<Values>({
    resolver: zodResolver(FinancialAccountInsertSchema),
    defaultValues: {
      name: initial?.name ?? "",
      type: initial?.type ?? "checking",
      initial_balance: initial?.initial_balance ?? 0,
      current_balance: initial?.current_balance ?? 0
    }
  });

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
      })}
    >
      <div className="space-y-2">
        <Label htmlFor="name">
          Nome da Conta
        </Label>

        <Input
          id="name"
          {...form.register("name")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">
          Tipo da Conta
        </Label>

        <select
          id="type"
          className="w-full rounded-md border px-3 py-2"
          {...form.register("type")}
        >
          <option value="checking">
            Conta Corrente
          </option>

          <option value="savings">
            Poupan�a
          </option>

          <option value="credit_card">
            Cart�o de Cr�dito
          </option>

          <option value="cash">
            Dinheiro
          </option>
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="initial_balance">
          Saldo Inicial
        </Label>

        <Input
          id="initial_balance"
          type="number"
          step="0.01"
          {...form.register("initial_balance", {
            valueAsNumber: true
          })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="current_balance">
          Saldo Atual
        </Label>

        <Input
          id="current_balance"
          type="number"
          step="0.01"
          {...form.register("current_balance", {
            valueAsNumber: true
          })}
        />
      </div>

      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={isSubmitting}
        >
          Salvar
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
