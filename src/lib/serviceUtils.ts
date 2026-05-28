import { z } from "zod";

/** Opções do algoritmo de retry. */
export interface RetryOptions {
  /** Número máximo de tentativas. */
  maxRetries: number;
  /** Backoff inicial em ms. */
  initialBackoffMs: number;
  /** Backoff máximo em ms. */
  maxBackoffMs: number;
  /** Jitter em ms (randomização). */
  jitterMs: number;
}

/** Converte unknown para Error de forma segura. */
export function toError(err: unknown): Error {
  if (err instanceof Error) return err;
  if (typeof err === "string") return new Error(err);
  try {
    return new Error(JSON.stringify(err));
  } catch {
    return new Error("Erro desconhecido.");
  }
}

/** Normaliza erros para mensagens amigáveis pt-BR (sem vazar detalhes). */
export function toUserMessage(err: unknown): string {
  if (err && typeof err === "object" && "code" in err && typeof (err as { code?: unknown }).code === "string") {
    const code = (err as { code: string }).code;
    if (code === "42501") return "Você não tem permissão para esta ação.";
    if (code === "23505") return "Já existe um registro com esses dados (duplicado).";
    if (code === "42P01") return "O schema do banco ainda não foi aplicado. Rode as migrations do Supabase.";
    if (code === "PGRST116") return "Registro não encontrado.";
  }
  const e = toError(err);
  if (e.message.toLowerCase().includes("network")) return "Sem conexão. Tente novamente.";
  return "Não foi possível concluir a operação. Tente novamente.";
}

/** Executa uma função com retry exponencial. */
export async function withRetry<T>(fn: () => Promise<T>, options?: Partial<RetryOptions>): Promise<T> {
  const cfg: RetryOptions = {
    maxRetries: options?.maxRetries ?? 3,
    initialBackoffMs: options?.initialBackoffMs ?? 250,
    maxBackoffMs: options?.maxBackoffMs ?? 2500,
    jitterMs: options?.jitterMs ?? 150
  };

  let attempt = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      return await fn();
    } catch (err: unknown) {
      attempt += 1;
      if (attempt > cfg.maxRetries) throw err;
      const backoff = Math.min(cfg.maxBackoffMs, cfg.initialBackoffMs * 2 ** (attempt - 1));
      const jitter = Math.floor(Math.random() * cfg.jitterMs);
      await new Promise((r) => setTimeout(r, backoff + jitter));
    }
  }
}

/** Valida runtime arrays retornados por APIs externas. */
export function parseArray<T>(schema: z.ZodType<T>, input: unknown, fallback: T[] = []): T[] {
  const arrSchema = z.array(schema);
  const parsed = arrSchema.safeParse(input);
  return parsed.success ? parsed.data : fallback;
}