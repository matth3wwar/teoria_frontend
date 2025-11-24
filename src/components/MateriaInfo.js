import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiFetch } from "../api";

export default function MateriaInfo(){
  const { id } = useParams();
  const [materia, setMateria] = useState(null);
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
  load();
}, [id]);


  async function load(){
    const m = await apiFetch(`/api/materias/${id}`);
    // also fetch students via the materia object (has estudiantes)
    setMateria(m);
  }

  async function addEstudiante(){
    try {
      // find user by correo
      const users = await apiFetch(`/api/usuarios`);
      const u = users.find(x => x.correo === correo);
      if (!u) { setError("Usuario no encontrado"); return; }
      await apiFetch(`/api/materias/${id}/matricular`, {
        method:"POST",
        body: JSON.stringify({ estudianteId: u.id })
      });
      setCorreo(""); setError(null); load();
    } catch (e) {
      setError(e.body?.error || e.message);
    }
  }

  async function goToNotas(mid, sid){
    window.location.href = `/profesor/materias/${mid}/estudiantes/${sid}/notas`;
  }

  if (!materia) return <div>Loading...</div>;
  return (
    <div style={{padding:20}}>
      <h2>Materia: {materia.nombre}</h2>
      <Link to="/profesor/materias">← Volver</Link>
      <h3>Estudiantes</h3>
      <ul>
        {materia.estudiantes?.map(s => (
          <li key={s.id}>{s.nombre} {s.apellido} ({s.correo})
            <button onClick={()=>goToNotas(materia.id, s.id)}>Ver notas</button>
          </li>
        ))}
      </ul>

      <div>
        <h4>Agregar estudiante por correo</h4>
        <input placeholder="correo" value={correo} onChange={e=>setCorreo(e.target.value)} />
        <button onClick={addEstudiante}>Agregar</button>
        {error && <div style={{color:"red"}}>{error}</div>}
      </div>
    </div>
  );
}
