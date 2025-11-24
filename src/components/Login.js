import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../api";

export default function Login(){
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const nav = useNavigate();

  async function submit(e){ 
    e.preventDefault();
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ correo, password })
      });
      // res contains id, rol, etc.
      localStorage.setItem("user", JSON.stringify(res));
      if (res.rol.toUpperCase() === "ALUMNO") nav("/alumno/materias");
      else if (res.rol.toUpperCase() === "PROFESOR") nav("/profesor/materias");
      else nav("/login");
    } catch (e) {
      setErr(e.body?.error || e.message);
    }
  }

  return (
    <div style={{padding:20}}>
      <h2>Login</h2>
      <form onSubmit={submit}>
        <div><input placeholder="correo" value={correo} onChange={e=>setCorreo(e.target.value)} /></div>
        <div><input type="password" placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
        <button type="submit">Entrar</button>
      </form>
      {err && <div style={{color:"red"}}>{err}</div>}
      <div><Link to="/register">Registrarse</Link></div>
    </div>
  );
}
