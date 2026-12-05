import { Navigate, Route, Routes } from 'react-router-dom';
import Login from '../pages/Login';
import Autocadastro from '../pages/Autocadastro';
import PainelAluno from '../pages/PainelAluno';
import EnvioPdf from '../pages/EnvioPdf';
import SolicitarBanca from '../pages/SolicitarBanca';
import PainelProfessor from '../pages/PainelProfessor';
import AvaliacaoBanca from '../pages/AvaliacaoBanca';
import PainelCoordenador from '../pages/PainelCoordenador';
import Salas from '../pages/Salas';
import Periodos from '../pages/Periodos';
import Professores from '../pages/Professores';
import Alunos from '../pages/Alunos';
import AgendaBancas from '../pages/AgendaBancas';
import type { Usuario } from '../models/Usuario';

export type UsuarioLogado = Pick<Usuario, 'id' | 'nome' | 'email' | 'perfil'>;

interface AppRouterProps {
  usuario: UsuarioLogado | null;
  onLogin: (usuario: Usuario) => void;
}

export default function AppRouter({ usuario, onLogin }: AppRouterProps) {
  if (usuario === null) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={onLogin} />} />
        <Route path="/cadastro" element={<Autocadastro />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  // página inicial de cada perfil
  let inicio = '/aluno';
  if (usuario.perfil === 'PROFESSOR') {
    inicio = '/professor';
  } else if (usuario.perfil === 'COORDENADOR') {
    inicio = '/coordenador';
  }

  return (
    <Routes>
      <Route
        path="/aluno"
        element={usuario.perfil === 'ALUNO' ? <PainelAluno usuarioId={usuario.id} /> : <Navigate to={inicio} />}
      />
      <Route
        path="/aluno/enviar-pdf"
        element={usuario.perfil === 'ALUNO' ? <EnvioPdf usuarioId={usuario.id} /> : <Navigate to={inicio} />}
      />
      <Route
        path="/aluno/solicitar-banca"
        element={usuario.perfil === 'ALUNO' ? <SolicitarBanca usuarioId={usuario.id} /> : <Navigate to={inicio} />}
      />
      <Route
        path="/professor"
        element={usuario.perfil === 'PROFESSOR' ? <PainelProfessor usuarioId={usuario.id} /> : <Navigate to={inicio} />}
      />
      <Route
        path="/professor/bancas"
        element={usuario.perfil === 'PROFESSOR' ? <AvaliacaoBanca usuarioId={usuario.id} /> : <Navigate to={inicio} />}
      />
      <Route
        path="/coordenador"
        element={usuario.perfil === 'COORDENADOR' ? <PainelCoordenador /> : <Navigate to={inicio} />}
      />
      <Route
        path="/coordenador/bancas"
        element={usuario.perfil === 'COORDENADOR' ? <AgendaBancas /> : <Navigate to={inicio} />}
      />
      <Route
        path="/coordenador/salas"
        element={usuario.perfil === 'COORDENADOR' ? <Salas /> : <Navigate to={inicio} />}
      />
      <Route
        path="/coordenador/periodos"
        element={usuario.perfil === 'COORDENADOR' ? <Periodos /> : <Navigate to={inicio} />}
      />
      <Route
        path="/coordenador/professores"
        element={usuario.perfil === 'COORDENADOR' ? <Professores /> : <Navigate to={inicio} />}
      />
      <Route
        path="/coordenador/alunos"
        element={usuario.perfil === 'COORDENADOR' ? <Alunos coordenadorId={usuario.id} /> : <Navigate to={inicio} />}
      />
      <Route path="*" element={<Navigate to={inicio} />} />
    </Routes>
  );
}
