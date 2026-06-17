import React, { useCallback, useId, useMemo } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FamilyMemberInsertSchema, type FamilyMember } from "@/lib/schemas";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Values = z.infer<typeof FamilyMemberInsertSchema>;

/** Props do FamilyMemberForm. */
export interface FamilyMemberFormProps {
  /** Valores iniciais (quando editando). */
  initial?: FamilyMember | null;
  /** Salvar (create/update). */
  onSubmit: (_values: Values) => Promise<void>;
  /** Cancelar. */
  onCancel: () => void;
  /** Carregando (submit). */
  isSubmitting: boolean;
}

/** Formulário de FamilyMember com validação Zod. */
export function FamilyMemberForm({ initial, onSubmit, onCancel, isSubmitting }: FamilyMemberFormProps): React.ReactElement {
  const roleId = useId();
  const nameId = useId();
  const emailId = useId();

  const defaultValues = useMemo<Values>(
    () => ({
      name: initial?.name ?? "",
      role: initial?.role ?? "other",
      email: initial?.email ?? ""
    }),
    [initial]
  );

  const form: UseFormReturn<Values> = useForm<Values>({
    resolver: zodResolver(FamilyMemberInsertSchema),
    defaultValues,
    mode: "onBlur"
  });

  const submit = useCallback(
    async (v: Values) => {
      await onSubmit(v);
    },
    [onSubmit]
  );

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
      <div>
        <label htmlFor={nameId} className="text-sm font-medium">
          Nome
        </label>
        <Input id={nameId} {...form.register("name")} errorMessage={form.formState.errors.name?.message} aria-required="true" />
      </div>

      <div>
        <label htmlFor={roleId} className="text-sm font-medium">
          Papel
        </label>
        <Select
          value={form.watch("role")}
          onValueChange={(v) => form.setValue("role", v as Values["role"], { shouldValidate: true, shouldDirty: true })}
        >
          <SelectTrigger id={roleId} aria-required="true">
            <SelectValue placeholder="Selecione..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="parent">Responsável</SelectItem>
            <SelectItem value="spouse">Cônjuge</SelectItem>
            <SelectItem value="child">Filho(a)</SelectItem>
            <SelectItem value="other">Outro</SelectItem>
          </SelectContent>
        </Select>
        {form.formState.errors.role?.message ? <p className="mt-1 text-xs text-destructive">{form.formState.errors.role.message}</p> : null}
      </div>

      <div>
        <label htmlFor={emailId} className="text-sm font-medium">
          Email (opcional)
        </label>
        <Input id={emailId} type="email" {...form.register("email")} errorMessage={form.formState.errors.email?.message} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={isSubmitting} aria-label="Salvar FamilyMember">
          Salvar
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}