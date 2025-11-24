import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiFetch } from "../api"; // usa tu apiFetch actual

export default function ProfessorNotas() {
  const params = useParams();
  const mid = parseInt(params.mid, 10); // materia id
  const sid = parseInt(params.sid, 10); // estudiante id

  const [notas, setNotas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // estado para edición
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    valor: "",
    porcentaje: "",
    observacion: ""
  });

  useEffect(() => { load(); }, [mid, sid]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const all = await apiFetch("/api/notas");
      // espera NotaResponseDTO[]
      const filtered = all.filter(n => n.materiaId === mid && n.estudianteId === sid);
      setNotas(filtered);
    } catch (e) {
      console.error("Error cargando notas:", e);
      setError(e.body?.error || e.message || "Error cargando notas");
    } finally {
      setLoading(false);
    }
  }

  function startEdit(nota) {
    setEditingId(nota.id);
    setForm({
      valor: String(nota.valor ?? ""),
      porcentaje: String(nota.porcentaje ?? ""),
      observacion: nota.observacion ?? ""
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ valor: "", porcentaje: "", observacion: "" });
  }

  function onChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function saveEdit() {
    // validaciones simples en cliente
    const valor = form.valor === "" ? null : parseFloat(form.valor);
    const porcentaje = form.porcentaje === "" ? null : parseFloat(form.porcentaje);

    if (valor === null || Number.isNaN(valor) || valor < 0 || valor > 5) {
      return alert("Valor inválido. Debe estar entre 0.00 y 5.00");
    }
    if (porcentaje === null || Number.isNaN(porcentaje) || porcentaje < 0 || porcentaje > 100) {
      return alert("Porcentaje inválido. Debe estar entre 0 y 100");
    }

    try {
      // construir DTO acorde al backend
      const payload = {
        materiaId: mid,
        profesorId: JSON.parse(localStorage.getItem("user")).id,
        estudianteId: sid,
        valor: Number(valor),
        porcentaje: Number(porcentaje),
        observacion: form.observacion
      };

      // PUT a /api/notas/{editingId}
      const updated = await apiFetch(`/api/notas/${editingId}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });

      // updated es NotaResponseDTO
      // refrescar la lista localmente sin recargar todo o llamar load()
      setNotas(prev => prev.map(n => (n.id === updated.id ? updated : n)));
      cancelEdit();
    } catch (e) {
      console.error("Error guardando nota:", e);
      const msg = e.body?.error || e.message || "Error al actualizar nota";
      alert(msg);
    }
  }

  async function eliminarNota(id) {
    if (!window.confirm("¿Eliminar esta nota?")) return;
    try {
      await apiFetch(`/api/notas/${id}`, { method: "DELETE" });
      setNotas(prev => prev.filter(n => n.id !== id));
    } catch (e) {
      console.error("Error eliminando nota:", e);
      alert(e.body?.error || e.message || "Error al eliminar");
    }
  }

  // UI
  return (
    <div style={{ padding: 20 }}>
      <h2>Notas del estudiante</h2>
      <Link to={`/profesor/materias/${mid}/info`}>← Volver</Link>
      {loading && <p>Cargando...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <table style={{ width: "100%", marginTop: 12, borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #ddd", textAlign: "left" }}>Valor</th>
            <th style={{ borderBottom: "1px solid #ddd", textAlign: "left" }}>Porcentaje</th>
            <th style={{ borderBottom: "1px solid #ddd", textAlign: "left" }}>Observación</th>
            <th style={{ borderBottom: "1px solid #ddd" }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {notas.length === 0 && !loading && (
            <tr><td colSpan="4">No hay notas</td></tr>
          )}
          {notas.map(n => (
            <tr key={n.id}>
              <td style={{ padding: 8 }}>
                {editingId === n.id ? (
                  <input name="valor" value={form.valor} onChange={onChange} style={{ width: "6rem" }} />
                ) : (
                  String(n.valor)
                )}
              </td>
              <td style={{ padding: 8 }}>
                {editingId === n.id ? (
                  <input name="porcentaje" value={form.porcentaje} onChange={onChange} style={{ width: "6rem" }} />
                ) : (
                  String(n.porcentaje)
                )}
              </td>
              <td style={{ padding: 8 }}>
                {editingId === n.id ? (
                  <input name="observacion" value={form.observacion} onChange={onChange} style={{ width: "100%" }} />
                ) : (
                  n.observacion || ""
                )}
              </td>
              <td style={{ padding: 8, textAlign: "center" }}>
                {editingId === n.id ? (
                  <>
                    <button onClick={saveEdit} style={{ marginRight: 8 }}>Guardar</button>
                    <button onClick={cancelEdit}>Cancelar</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit(n)} style={{ marginRight: 8 }}>Editar</button>
                    <button onClick={() => eliminarNota(n.id)}>Eliminar</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 style={{ marginTop: 20 }}>Crear nueva nota</h3>
      <CreateNoteForm mid={mid} sid={sid} onCreated={(newNota) => setNotas(prev => [...prev, newNota])} />
    </div>
  );
}

/**
 * Formulario simple para crear nota (writer: profesor).
 * Reutiliza apiFetch y retorna NotaResponseDTO en onCreated.
 */
function CreateNoteForm({ mid, sid, onCreated }) {
  const [valor, setValor] = useState("");
  const [porcentaje, setPorcentaje] = useState("");
  const [observacion, setObservacion] = useState("");

  async function crear() {
    const v = parseFloat(valor);
    const p = parseFloat(porcentaje);
    if (Number.isNaN(v) || v < 0 || v > 5) return alert("Valor inválido (0.00-5.00)");
    if (Number.isNaN(p) || p < 0 || p > 100) return alert("Porcentaje inválido (0-100)");

    const payload = {
      materiaId: mid,
      profesorId: JSON.parse(localStorage.getItem("user")).id,
      estudianteId: sid,
      valor: v,
      porcentaje: p,
      observacion
    };

    try {
      const created = await apiFetch("/api/notas", { method: "POST", body: JSON.stringify(payload) });
      onCreated(created);
      setValor(""); setPorcentaje(""); setObservacion("");
    } catch (e) {
      console.error("Error creando nota:", e);
      alert(e.body?.error || e.message || "Error creando nota");
    }
  }

  return (
    <div style={{ marginTop: 8 }}>
      <input placeholder="valor (0-5)" value={valor} onChange={e => setValor(e.target.value)} />
      <input placeholder="porcentaje" value={porcentaje} onChange={e => setPorcentaje(e.target.value)} />
      <input placeholder="observacion" value={observacion} onChange={e => setObservacion(e.target.value)} />
      <button onClick={crear} style={{ marginLeft: 8 }}>Crear</button>
    </div>
  );
}
