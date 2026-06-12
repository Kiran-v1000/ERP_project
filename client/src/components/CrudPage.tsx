import { useEffect, useState } from "react";
import { list, create, update, remove } from "../api/client";

export interface Field {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "select";
  options?: string[];
}

interface Props {
  title: string;
  resource: string;
  fields: Field[];
  badgeKey?: string; // column rendered as a status badge
}

const badgeColors: Record<string, string> = {
  ACTIVE: "#16a34a", APPROVED: "#16a34a", AVAILABLE: "#16a34a", RECEIVED: "#16a34a",
  PENDING: "#d97706", "ON LEAVE": "#d97706", ALLOCATED: "#2563eb", MAINTENANCE: "#7c3aed",
  REJECTED: "#dc2626", RETIRED: "#6b7280",
};

export default function CrudPage({ title, resource, fields, badgeKey }: Props) {
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState<any>({});
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const refresh = () => list(resource).then(setRows).catch((e) => setError(e.message));
  useEffect(() => { refresh(); }, [resource]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const body: any = { ...form };
    fields.forEach((f) => {
      if (f.type === "number" && body[f.key] !== undefined) body[f.key] = Number(body[f.key]);
    });
    try {
      if (editing) await update(resource, editing, body);
      else await create(resource, body);
      setForm({}); setEditing(null); setShowForm(false);
      refresh();
    } catch (e: any) { setError(e.message); }
  };

  const startEdit = (row: any) => {
    setEditing(row.id);
    const f: any = {};
    fields.forEach((fl) => (f[fl.key] = row[fl.key] ?? ""));
    setForm(f);
    setShowForm(true);
  };

  const del = async (id: number) => {
    if (!confirm("Delete this record?")) return;
    try { await remove(resource, id); refresh(); } catch (e: any) { setError(e.message); }
  };

  const filtered = rows.filter((r) =>
    !search || JSON.stringify(r).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-head">
        <h1>{title}</h1>
        <div className="page-actions">
          <input className="search" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="btn primary" onClick={() => { setShowForm(!showForm); setEditing(null); setForm({}); }}>
            {showForm ? "Cancel" : `+ Add`}
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {showForm && (
        <form className="card form-grid" onSubmit={submit}>
          {fields.map((f) => (
            <label key={f.key}>
              {f.label}
              {f.type === "select" ? (
                <select required value={form[f.key] || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                  <option value="" disabled>Select…</option>
                  {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input required type={f.type || "text"} value={form[f.key] || ""}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
              )}
            </label>
          ))}
          <button className="btn primary" type="submit">{editing ? "Update" : "Save"}</button>
        </form>
      )}

      <div className="card">
        <table>
          <thead>
            <tr>{fields.map((f) => <th key={f.key}>{f.label}</th>)}<th /></tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id}>
                {fields.map((f) => (
                  <td key={f.key}>
                    {f.key === badgeKey ? (
                      <span className="badge" style={{ background: (badgeColors[row[f.key]] || "#6b7280") + "22", color: badgeColors[row[f.key]] || "#6b7280" }}>
                        {row[f.key]}
                      </span>
                    ) : String(row[f.key] ?? "")}
                  </td>
                ))}
                <td className="row-actions">
                  <button className="btn small" onClick={() => startEdit(row)}>Edit</button>
                  <button className="btn small danger" onClick={() => del(row.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={fields.length + 1} className="empty">No records</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
