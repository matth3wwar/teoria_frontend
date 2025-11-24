import React, { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { Link, useNavigate } from "react-router-dom";

export default function StudentMaterias(){
  const [materias,setMaterias]=useState([]);
  const nav = useNavigate();

  useEffect(()=>{
    load();
  },[]);

  async function load(){
    try {
      // GET /api/materias -> aspect filters on backend? Our aspect filters notas, not materias.
      // So fetch all materias and filter client-side by enrollment:
      const all = await apiFetch("/api/materias");
      const user = JSON.parse(localStorage.getItem("user"));
      const my = all.filter(m => (m.estudiantes || []).some(s => s.id === user.id));
      setMaterias(my);
    } catch (e) {
      if (e.status === 403) { alert("No autorizado"); localStorage.removeItem("user"); nav("/login"); }
    }
  }

  function logout(){ localStorage.removeItem("user"); nav("/login"); }

  return (
    <div style={{padding:20}}>
      <h2>Mis materias</h2>
      <button onClick={logout}>Cerrar sesión</button>
      <ul>
        {materias.map(m => (
          <li key={m.id}>
            {m.nombre} ({m.creditos} créditos) &nbsp;
            <Link to={`/alumno/materias/${m.id}/notas`}>Ver notas</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
