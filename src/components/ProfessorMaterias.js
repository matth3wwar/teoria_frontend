import React, { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { Link, useNavigate } from "react-router-dom";

export default function ProfessorMaterias(){
  const [materias, setMaterias] = useState([]);
  const [nombre,setNombre]=useState("");
  const [creditos,setCreditos]=useState(3);
  const nav = useNavigate();

  useEffect(() => {
  load();
}, []);


  async function load(){
    const all = await apiFetch("/api/materias");
    // show materias where current user is profesor associated via notas or via some ownership logic.
    // Simpler: filter materias that have any nota where profesor.id == current user id or materia.estudiantes contains? 
    // We'll show all materias for professor to manage (alternatively backend filter).
    const user = JSON.parse(localStorage.getItem("user"));
    // For now show all materias (front may filter), or you can filter by presence in notas.
    setMaterias(all);
  }

  async function crear(e){
    e.preventDefault();
    await apiFetch("/api/materias", { method:"POST", body: JSON.stringify({nombre, creditos: parseInt(creditos)}) });
    setNombre(""); setCreditos(3); load();
  }

  async function eliminar(id){
    if (!window.confirm("Eliminar?")) return;
    await apiFetch(`/api/materias/${id}`, { method:"DELETE" });
    load();
  }

  function logout(){ localStorage.removeItem("user"); nav("/login"); }

  return (
    <div style={{padding:20}}>
      <h2>Materias (Profesor)</h2>
      <button onClick={logout}>Cerrar sesión</button>
      <form onSubmit={crear}>
        <input placeholder="Nombre" value={nombre} onChange={e=>setNombre(e.target.value)} />
        <input type="number" value={creditos} onChange={e=>setCreditos(e.target.value)} />
        <button>Crear</button>
      </form>

      <ul>
        {materias.map(m => (
          <li key={m.id}>
            {m.nombre} ({m.creditos}) &nbsp;
            <Link to={`/profesor/materias/${m.id}/info`}>Información</Link> &nbsp;
            <button onClick={()=>eliminar(m.id)}>Eliminar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
