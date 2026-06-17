import { useMutation, useQuery, useQueryClient, type UseMutationResult, type UseQueryResult } from "@tanstack/react-query";
import type { FinancialAccount } from "@/lib/schemas";
import {
  createFinancialAccount,
  deleteFinancialAccount,
  listFinancialAccounts,
  updateFinancialAccount
} from "@/services/financialAccountService";
import { toUserMessage } from "@/lib/serviceUtils";

/** Retorno do hook de FinancialAccounts. */
export interface UseFinancialAccountsResult {
  list: UseQueryResult<FinancialAccount[], Error> & {
    isEmpty: boolean;
    emptyMessage: string;
  };

  create: UseMutationResult<FinancialAccount, Error, unknown>;

  update: UseMutationResult<
    FinancialAccount,
    Error,
    { id: string; input: unknown }
  >;

  remove: UseMutationResult<void, Error, string>;
}

/** Hook React Query para FinancialAccounts. */
export function useFinancialAccounts(): UseFinancialAccountsResult {
  const qc = useQueryClient();

  const listQ = useQuery<FinancialAccount[], Error>({
    queryKey: ["financialAccounts", "list"],
    queryFn: listFinancialAccounts,
    staleTime: 30_000,
    retry: 3
  });

  const createM = useMutation<FinancialAccount, Error, unknown>({
    mutationFn: createFinancialAccount,
    onSuccess: async () => {
      await qc.invalidateQueries({
        queryKey: ["financialAccounts", "list"]
      });
    }
  });

  const updateM = useMutation<
    FinancialAccount,
    Error,
    { id: string; input: unknown }
  >({
    mutationFn: ({ id, input }) =>
      updateFinancialAccount(id, input),

    onSuccess: async () => {
      await qc.invalidateQueries({
        queryKey: ["financialAccounts", "list"]
      });
    }
  });

  const removeM = useMutation<void, Error, string>({
    mutationFn: (id) => deleteFinancialAccount(id),

    onSuccess: async () => {
      await qc.invalidateQueries({
        queryKey: ["financialAccounts", "list"]
      });
    }
  });

  const isEmpty = (listQ.data?.length ?? 0) === 0;

  return {
    list: Object.assign(listQ, {
      isEmpty,
      emptyMessage: isEmpty
        ? "Nenhuma conta financeira encontrada."
        : ""
    }),

    create: createM,
    update: updateM,
    remove: removeM
  };
}

/** Converte erro unknown em mensagem amigável. */
export function financialAccountsErrorMessage(
  err: unknown
): string {
  return toUserMessage(err);
}
