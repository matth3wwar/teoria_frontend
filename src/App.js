import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import StudentMaterias from "./components/StudentMaterias";
import StudentNotas from "./components/StudentNotas";
import ProfessorMaterias from "./components/ProfessorMaterias";
import MateriaInfo from "./components/MateriaInfo";
import ProfessorNotas from "./components/ProfessorNotas";

function PrivateRoute({ children, roles }) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.rol.toUpperCase())) return <Navigate to="/login" />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/alumno/materias" element={
        <PrivateRoute roles={["ALUMNO"]}><StudentMaterias/></PrivateRoute>
      } />
      <Route path="/alumno/materias/:id/notas" element={
        <PrivateRoute roles={["ALUMNO"]}><StudentNotas/></PrivateRoute>
      } />

      <Route path="/profesor/materias" element={
        <PrivateRoute roles={["PROFESOR"]}><ProfessorMaterias/></PrivateRoute>
      }/>
      <Route path="/profesor/materias/:id/info" element={
        <PrivateRoute roles={["PROFESOR"]}><MateriaInfo/></PrivateRoute>
      } />
      <Route path="/profesor/materias/:mid/estudiantes/:sid/notas" element={
        <PrivateRoute roles={["PROFESOR"]}><ProfessorNotas/></PrivateRoute>
      } />

      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}


/*import logo from './logo.svg';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
      </header>
    </div>
  );
}

export default App;
*/