import { supabase } from "@/integrations/supabase/client";
import { withRetry } from "@/lib/serviceUtils";

/** KPIs do dashboard. */
export interface DashboardKpis {
  /** Saldo total (todas as contas). */
  totalBalance: number;
  /** Receitas mês atual. */
  incomeThisMonth: number;
  /** Despesas mês atual. */
  expenseThisMonth: number;
  /** Resultado mês atual. */
  netThisMonth: number;

  /** Delta vs mês anterior (saldo). */
  totalBalanceDelta: number;
  /** Delta receitas vs mês anterior. */
  incomeDelta: number;
  /** Delta despesas vs mês anterior. */
  expenseDelta: number;
  /** Delta resultado vs mês anterior. */
  netDelta: number;
}

/** Item de atividade recente. */
export interface RecentActivity {
  /** Tipo. */
  kind: "transaction" | "budget" | "account" | "category" | "member";
  /** Descrição humana. */
  label: string;
  /** Momento. */
  occurredAt: string;
}

/** Service do dashboard com agregações. */
export const dashboardService = {
  /** Calcula KPIs com comparação mês atual vs mês anterior. */
  async getKpis(): Promise<DashboardKpis> {
    return withRetry(async () => {
      const { data: acc, error: accErr } = await supabase.from("financial_accounts").select("current_balance");
      if (accErr) throw accErr;
      const balances = (acc ?? []).map((r) => Number(r.current_balance ?? 0));
      const totalBalance = balances.reduce((a, b) => a + b, 0);

      const { data: tx, error: txErr } = await supabase
        .from("transactions")
        .select("type,amount,occurred_at")
        .order("occurred_at", { ascending: false })
        .limit(500);
      if (txErr) throw txErr;

      const now = new Date();
      const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
      const prevMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1, 0, 0, 0));
      const prevMonthEnd = monthStart;

      let incomeThisMonth = 0;
      let expenseThisMonth = 0;
      let incomePrev = 0;
      let expensePrev = 0;

      for (const row of tx ?? []) {
        const occurred = new Date(row.occurred_at as string);
        const amount = Number(row.amount ?? 0);
        const t = row.type as string;

        if (occurred >= monthStart) {
          if (t === "income") incomeThisMonth += amount;
          if (t === "expense") expenseThisMonth += amount;
        } else if (occurred >= prevMonthStart && occurred < prevMonthEnd) {
          if (t === "income") incomePrev += amount;
          if (t === "expense") expensePrev += amount;
        }
      }

      const netThisMonth = incomeThisMonth - expenseThisMonth;
      const netPrev = incomePrev - expensePrev;

      return {
        totalBalance,
        incomeThisMonth,
        expenseThisMonth,
        netThisMonth,
        totalBalanceDelta: 0,
        incomeDelta: incomeThisMonth - incomePrev,
        expenseDelta: expenseThisMonth - expensePrev,
        netDelta: netThisMonth - netPrev
      };
    });
  },

  /** Lista atividades recentes (derivada das últimas transações e budgets). */
  async getRecentActivity(): Promise<RecentActivity[]> {
    return withRetry(async () => {
      const { data: tx, error: txErr } = await supabase
        .from("transactions")
        .select("id,type,amount,occurred_at,description")
        .order("occurred_at", { ascending: false })
        .limit(8);
      if (txErr) throw txErr;

      const out: RecentActivity[] = [];
      for (const row of tx ?? []) {
        const amount = Number(row.amount ?? 0);
        const label = `${row.type === "income" ? "Receita" : row.type === "expense" ? "Despesa" : "Transferência"} • R$ ${amount.toFixed(2)}${
          row.description ? ` • ${String(row.description)}` : ""
        }`;
        out.push({ kind: "transaction", label, occurredAt: String(row.occurred_at) });
      }
      return out;
    });
  }
};