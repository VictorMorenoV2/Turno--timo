/**
 * Rutas (pantallas) de la aplicación.
 * Cada módulo indica qué permisos se necesitan para entrar.
 */
import { Navigate, Route, Routes } from 'react-router-dom';
import RutaPrivada from './components/RutaPrivada.jsx';
import Login from './pages/Login.jsx';
import Menu from './pages/Menu.jsx';
import ModuloUsuarios from './pages/usuarios/ModuloUsuarios.jsx';
import ListaCuadros from './pages/buses/ListaCuadros.jsx';
import EditorCuadro from './pages/buses/EditorCuadro.jsx';
import TablasAuxiliares from './pages/buses/auxiliares/TablasAuxiliares.jsx';
import ListaProgramaciones from './pages/conductores/ListaProgramaciones.jsx';
import EditorProgramacion from './pages/conductores/EditorProgramacion.jsx';
import TablasConductores from './pages/conductores/auxiliares/TablasConductores.jsx';
import MiniFms from './pages/fms/MiniFms.jsx';

// Permisos que dan acceso a cada módulo
const PERMISOS_USUARIOS = ['USUARIOS_MI_INFO', 'USUARIOS_LISTADO', 'ROLES_PERMISOS'];
const PERMISOS_BUSES = ['MOD_BUSES'];
const PERMISOS_CONDUCTORES = ['MOD_CONDUCTORES'];
const PERMISOS_FMS = ['MOD_FMS'];

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={<RutaPrivada><Menu /></RutaPrivada>} />

      {/* Módulo 1: Administración de usuarios */}
      <Route path="/usuarios" element={<RutaPrivada permisos={PERMISOS_USUARIOS}><ModuloUsuarios /></RutaPrivada>} />

      {/* Módulo 2: Programación de buses */}
      <Route path="/buses" element={<RutaPrivada permisos={PERMISOS_BUSES}><ListaCuadros /></RutaPrivada>} />
      <Route path="/buses/cuadros/nuevo" element={<RutaPrivada permisos={PERMISOS_BUSES}><EditorCuadro /></RutaPrivada>} />
      <Route path="/buses/cuadros/:id" element={<RutaPrivada permisos={PERMISOS_BUSES}><EditorCuadro /></RutaPrivada>} />
      <Route path="/buses/auxiliares" element={<RutaPrivada permisos={PERMISOS_BUSES}><TablasAuxiliares /></RutaPrivada>} />

      {/* Módulo 3: Programación de conductores */}
      <Route path="/conductores" element={<RutaPrivada permisos={PERMISOS_CONDUCTORES}><ListaProgramaciones /></RutaPrivada>} />
      <Route path="/conductores/auxiliares" element={<RutaPrivada permisos={PERMISOS_CONDUCTORES}><TablasConductores /></RutaPrivada>} />
      <Route path="/conductores/programaciones/:id" element={<RutaPrivada permisos={PERMISOS_CONDUCTORES}><EditorProgramacion /></RutaPrivada>} />

      {/* Módulo 4: Mini FMS */}
      <Route path="/fms" element={<RutaPrivada permisos={PERMISOS_FMS}><MiniFms /></RutaPrivada>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
