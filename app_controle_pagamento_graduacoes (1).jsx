import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "graduacoes_app_v4";
const LEGACY_STORAGE_KEYS = ["graduacoes_app_v3","graduacoes_app_v2","graduacoes_app_v1"];
const MODALIDADE = "Jiu-Jitsu";
const GRAU_PRICE = 65;

const PRICE_TABLE = {
  [MODALIDADE]: {
    "Faixa Branca": 100,
    "Faixa Amarela": 220,
    "Faixa Amarela e Preto": 220,
    "Faixa Laranja": 270,
    "Faixa Laranja e Preto": 270,
    "Faixa Verde": 350,
    "Faixa Verde e Preto": 350,
    "Faixa Azul": 450,
    "Faixa Marrom": 750,
    "Faixa Preta": 1200,
  },
};

const GRADUACOES = [
  "Faixa Branca",
  "Faixa Amarela",
  "Faixa Amarela e Preto",
  "Faixa Laranja",
  "Faixa Laranja e Preto",
  "Faixa Verde",
  "Faixa Verde e Preto",
  "Faixa Azul",
  "Faixa Marrom",
  "Faixa Preta",
];

function currency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value || 0));
}

function buildGradeLabel(grau) {
  return `${grau}º grau`;
}

function parseGradeNumber(value) {
  const match = String(value || "").match(/^(\d+)º grau$/);
  return match ? Number(match[1]) : null;
}

function isGradeOption(value) {
  return parseGradeNumber(value) !== null;
}

function getPriceByTarget(target) {
  return PRICE_TABLE[MODALIDADE][target] ?? 0;
}

function getSuggestedValue(nextOption) {
  if (!nextOption) return 0;
  if (isGradeOption(nextOption)) return GRAU_PRICE;
  return getPriceByTarget(nextOption);
}

function getAllowedNextOptions(currentGraduation, currentGrades) {
  const currentIndex = GRADUACOES.indexOf(currentGraduation);
  if (currentIndex === -1) return [];

  const options = [];
  const grades = Number(currentGrades || 0);

  for (let nextGrade = grades + 1; nextGrade <= 12; nextGrade++) {
    options.push(buildGradeLabel(nextGrade));
  }

  if (currentIndex < GRADUACOES.length - 1) {
    options.push(GRADUACOES[currentIndex + 1]);
  }

  return options;
}

function inputStyle() {
  return {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 12,
    border: "1px solid #dbe2ea",
    background: "#fff",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  };
}

function cardStyle() {
  return {
    background: "#ffffff",
    borderRadius: 20,
    border: "1px solid #e8edf3",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
  };
}

function compactCellStyle(fontWeight = 400) {
  return {
    padding: "10px 8px",
    borderBottom: "1px solid #f1f5f9",
    fontSize: 12,
    whiteSpace: "nowrap",
    fontWeight,
    lineHeight: 1.2,
  };
}

function createInitialForm() {
  return {
    nome: "",
    filiado: "sim",
    graduacaoAtual: "Faixa Branca",
    graus: 0,
    proximaGraduacao: "1º grau",
    valor: GRAU_PRICE,
    ultimaGraduacao: "",
    pago: false,
  };
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(createInitialForm());

  useEffect(() => {
    try {
      let saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        for (const legacyKey of LEGACY_STORAGE_KEYS) {
          const legacySaved = localStorage.getItem(legacyKey);
          if (legacySaved) {
            saved = legacySaved;
            localStorage.setItem(STORAGE_KEY, legacySaved);
            break;
          }
        }
      }

      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) setStudents(parsed);
    } catch {
      setStudents([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  const availableNextOptions = useMemo(() => {
    return getAllowedNextOptions(form.graduacaoAtual, form.graus);
  }, [form.graduacaoAtual, form.graus]);

  useEffect(() => {
    const first = availableNextOptions[0] || "";
    const valid = availableNextOptions.includes(form.proximaGraduacao);
    const next = valid ? form.proximaGraduacao : first;
    const value = getSuggestedValue(next);

    setForm((prev) => ({ ...prev, proximaGraduacao: next, valor: value }));
  }, [availableNextOptions]);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;

    return students.filter((student) =>
      student.nome.toLowerCase().includes(q)
    );
  }, [students, query]);

  const total = students.reduce((a, b) => a + Number(b.valor || 0), 0);
  const recebido = students
    .filter((s) => s.pago)
    .reduce((a, b) => a + Number(b.valor || 0), 0);
  const pendente = students
    .filter((s) => !s.pago)
    .reduce((a, b) => a + Number(b.valor || 0), 0);

  function resetForm() {
    setForm(createInitialForm());
  }

  function addStudent(e) {
    e.preventDefault();

    if (!form.nome.trim()) return;

    if (form.filiado === "nao") {
      alert("Aluno não filiado não pode graduar.");
      return;
    }

    const item = {
      id: Date.now(),
      ...form,
    };

    setStudents((prev) => [item, ...prev]);
    resetForm();
  }

  function togglePaid(id) {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, pago: !s.pago } : s))
    );
  }

  function removeStudent(id) {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <div style={{ minHeight: "100vh", padding: 24, fontFamily: "Arial" }}>
      <div style={{ maxWidth: 1100, margin: "auto" }}>

        <div style={{ ...cardStyle(), padding: 28, marginBottom: 20 }}>
          <h1>Controle de Graduações</h1>
          <p>
            Total: {currency(total)} | Recebido: {currency(recebido)} | Pendente: {currency(pendente)}
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 20 }}>

          <div style={{ ...cardStyle(), padding: 22 }}>

            <h2>Novo cadastro</h2>

            <form onSubmit={addStudent} style={{ display: "grid", gap: 10 }}>

              <input
                style={inputStyle()}
                placeholder="Nome do aluno"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
              />

              <select
                style={inputStyle()}
                value={form.filiado}
                onChange={(e) => setForm({ ...form, filiado: e.target.value })}
              >
                <option value="sim">Filiado</option>
                <option value="nao">Não filiado</option>
              </select>

              <select
                style={inputStyle()}
                value={form.graduacaoAtual}
                onChange={(e) => setForm({ ...form, graduacaoAtual: e.target.value })}
              >
                {GRADUACOES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>

              <select
                style={inputStyle()}
                value={form.graus}
                onChange={(e) => setForm({ ...form, graus: Number(e.target.value) })}
              >
                {Array.from({ length: 13 }, (_, i) => (
                  <option key={i} value={i}>{i}º grau</option>
                ))}
              </select>

              <select
                style={inputStyle()}
                value={form.proximaGraduacao}
                onChange={(e) => setForm({ ...form, proximaGraduacao: e.target.value })}
              >
                {availableNextOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>

              <input
                type="date"
                style={inputStyle()}
                value={form.ultimaGraduacao}
                onChange={(e) => setForm({ ...form, ultimaGraduacao: e.target.value })}
              />

              <input style={inputStyle()} value={form.valor} readOnly />

              <button type="submit">Salvar aluno</button>

            </form>
          </div>

          <div style={{ ...cardStyle(), padding: 22 }}>

            <input
              style={{ ...inputStyle(), marginBottom: 10 }}
              placeholder="Buscar aluno"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <table style={{ width: "100%", fontSize: 12 }}>

              <thead>
                <tr>
                  <th>Aluno</th>
                  <th>Filiado</th>
                  <th>Faixa</th>
                  <th>Graus</th>
                  <th>Próxima</th>
                  <th>Valor</th>
                  <th>Última graduação</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>

                {filteredStudents.map((s) => (
                  <tr key={s.id}>
                    <td>{s.nome}</td>
                    <td>{s.filiado}</td>
                    <td>{s.graduacaoAtual}</td>
                    <td>{s.graus}º</td>
                    <td>{s.proximaGraduacao}</td>
                    <td>{currency(s.valor)}</td>
                    <td>{s.ultimaGraduacao}</td>
                    <td>{s.pago ? "Pago" : "Pendente"}</td>
                    <td>
                      <button onClick={() => togglePaid(s.id)}>Pago</button>
                      <button onClick={() => removeStudent(s.id)}>Excluir</button>
                    </td>
                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        </div>

      </div>
    </div>
  );
}
