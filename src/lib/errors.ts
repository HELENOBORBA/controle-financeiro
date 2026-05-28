import { toError, toUserMessage } from "@/lib/serviceUtils";

/** Normaliza unknown para Error e mensagem pt-BR. */
export function normalizeError(err: unknown): { error: Error; userMessage: string } {
  return { error: toError(err), userMessage: toUserMessage(err) };
}