/**
 * Rutas (pantallas) de la aplicación.
 */
import { Navigate, Route, Routes } from 'react-router-dom';
import RutaPrivada from './components/RutaPrivada.jsx';
import Login from './pages/Login.jsx';
import Menu from './pages/Menu.jsx';
import EnConstruccion from './pages/EnConstruccion.jsx';
import ListaCuadros from './pages/buses/ListaCuadros.jsx';
import EditorCuadro from './pages/buses/EditorCuadro.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={<RutaPrivada><Menu /></RutaPrivada>} />

      {/* Módulo 2: Programación de buses */}
      <Route path="/buses" element={<RutaPrivada><ListaCuadros /></RutaPrivada>} />
      <Route path="/buses/cuadros/nuevo" element={<RutaPrivada><EditorCuadro /></RutaPrivada>} />
      <Route path="/buses/cuadros/:id" element={<RutaPrivada><EditorCuadro /></RutaPrivada>} />

      {/* Módulos pendientes */}
      <Route path="/usuarios" element={<RutaPrivada><EnConstruccion titulo="Administración de Usuarios" /></RutaPrivada>} />
      <Route path="/conductores" element={<RutaPrivada><EnConstruccion titulo="Programación de Conductores" /></RutaPrivada>} />
      <Route path="/fms" element={<RutaPrivada><EnConstruccion titulo="Mini FMS" /></RutaPrivada>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
