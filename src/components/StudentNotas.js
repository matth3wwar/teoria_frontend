import React, { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { useParams, Link, useNavigate } from "react-router-dom";

export default function StudentNotas(){
  const { id } = useParams(); // id de materia
  const [notas, setNotas] = useState([]);
  const nav = useNavigate();

  useEffect(() => { load(); }, [id]);

  async function load(){
    try {
      const all = await apiFetch("/api/notas"); // ahora devuelve NotaResponseDTO[]
      const user = JSON.parse(localStorage.getItem("user"));
      const my = all.filter(n => n.materiaId === parseInt(id) && n.estudianteId === user.id);
      setNotas(my);
    } catch (e) {
      if (e.status === 403) { alert("No autorizado"); localStorage.removeItem("user"); nav("/login"); }
      else console.error(e);
    }
  }

  return (
    <div style={{padding:20}}>
      <h2>Notas de la materia</h2>
      <Link to="/alumno/materias">← Volver</Link>
      <ul>
        {notas.map(n => (
          <li key={n.id}>
            {n.estudianteNombre} - Valor: {n.valor} - Porc: {n.porcentaje} - {n.observacion}
          </li>
        ))}
      </ul>
    </div>
  );
}
