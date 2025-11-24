import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api";

export default function Register(){
  const [nombre,setNombre]=useState("");
  const [apellido,setApellido]=useState("");
  const [correo,setCorreo]=useState("");
  const [password,setPassword]=useState("");
  const [rol,setRol]=useState("ALUMNO");
  const [err,setErr]=useState(null);
  const nav = useNavigate();

  async function submit(e){
    e.preventDefault();
    try {
      const user = { nombre, apellido, correo, rol, password };
      const res = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(user)
      });
      // auto-login: store returned res
      localStorage.setItem("user", JSON.stringify({ id: res.id, rol: res.rol, nombre: res.nombre }));
      if (res.rol.toUpperCase() === "ALUMNO") nav("/alumno/materias");
      else nav("/profesor/materias");
    } catch (e) {
      setErr(e.body?.error || e.message);
    }
  }

  return (
    <div style={{padding:20}}>
      <h2>Registro</h2>
      <form onSubmit={submit}>
        <input placeholder="Nombre" value={nombre} onChange={e=>setNombre(e.target.value)} /><br/>
        <input placeholder="Apellido" value={apellido} onChange={e=>setApellido(e.target.value)} /><br/>
        <input placeholder="Correo" value={correo} onChange={e=>setCorreo(e.target.value)} /><br/>
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} /><br/>
        <select value={rol} onChange={e=>setRol(e.target.value)}>
          <option value="ALUMNO">Alumno</option>
          <option value="PROFESOR">Profesor</option>
        </select><br/>
        <button type="submit">Registrar</button>
      </form>
      {err && <div style={{color:"red"}}>{err}</div>}
    </div>
  );
}
