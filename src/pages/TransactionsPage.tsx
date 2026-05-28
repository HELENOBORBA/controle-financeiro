import { useState } from "react";

interface Transaction {
  id: number;
  descricao: string;
  valor: number;
  tipo: "receita" | "despesa";
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState<"receita" | "despesa">("receita");

  function adicionarTransacao() {
    if (!descricao || !valor) return;

    const nova: Transaction = {
      id: Date.now(),
      descricao,
      valor: Number(valor),
      tipo
    };

    setTransactions((prev) => [...prev, nova]);

    setDescricao("");
    setValor("");
    setTipo("receita");
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>ERP Financeiro Validado</h1>

      <div
        style={{
          display: "flex",
          gap: 12,
          marginTop: 20,
          marginBottom: 20
        }}
      >
        <input
          placeholder="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />

        <input
          placeholder="Valor"
          type="number"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />

        <select
          value={tipo}
          onChange={(e) =>
            setTipo(e.target.value as "receita" | "despesa")
          }
        >
          <option value="receita">Receita</option>
          <option value="despesa">Despesa</option>
        </select>

        <button onClick={adicionarTransacao}>
          Adicionar
        </button>
      </div>

      <table width="100%" border={1} cellPadding={10}>
        <thead>
          <tr>
            <th>Descrição</th>
            <th>Valor</th>
            <th>Tipo</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((t) => (
            <tr key={t.id}>
              <td>{t.descricao}</td>
              <td>R$ {t.valor.toFixed(2)}</td>
              <td>{t.tipo}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

