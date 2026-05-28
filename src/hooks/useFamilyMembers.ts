import { useMutation, useQuery, useQueryClient, type UseMutationResult, type UseQueryResult } from "@tanstack/react-query";
import type { FamilyMember } from "@/lib/schemas";
import { createFamilyMember, deleteFamilyMember, listFamilyMembers, updateFamilyMember } from "@/services/familyMemberService";
import { toUserMessage } from "@/lib/serviceUtils";

/** Retorno do hook de FamilyMembers. */
export interface UseFamilyMembersResult {
  /** Query da lista. */
  list: UseQueryResult<FamilyMember[], Error> & { isEmpty: boolean; emptyMessage: string };
  /** Mutação create. */
  create: UseMutationResult<FamilyMember, Error, unknown>;
  /** Mutação update. */
  update: UseMutationResult<FamilyMember, Error, { id: string; input: unknown }>;
  /** Mutação delete. */
  remove: UseMutationResult<void, Error, string>;
}

/** Hook de dados para FamilyMember (React Query). */
export function useFamilyMembers(): UseFamilyMembersResult {
  const qc = useQueryClient();

  const listQ = useQuery<FamilyMember[], Error>({
    queryKey: ["familyMembers", "list"],
    queryFn: listFamilyMembers,
    staleTime: 30_000,
    retry: 3
  });

  const createM = useMutation<FamilyMember, Error, unknown>({
    mutationFn: createFamilyMember,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["familyMembers", "list"] });
    }
  });

  const updateM = useMutation<FamilyMember, Error, { id: string; input: unknown }>({
    mutationFn: ({ id, input }) => updateFamilyMember(id, input),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["familyMembers", "list"] });
    }
  });

  const removeM = useMutation<void, Error, string>({
    mutationFn: (id) => deleteFamilyMember(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["familyMembers", "list"] });
    }
  });

  const isEmpty = (listQ.data?.length ?? 0) === 0;

  return {
    list: Object.assign(listQ, {
      isEmpty,
      emptyMessage: isEmpty ? "Nenhum FamilyMember encontrado." : ""
    }),
    create: createM,
    update: updateM,
    remove: removeM
  };
}

/** Converte erro unknown em mensagem amigável (re-export). */
export function familyMembersErrorMessage(err: unknown): string {
  return toUserMessage(err);
}