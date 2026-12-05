import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import PainelAluno from './pages/PainelAluno';
import EnvioPdf from './pages/EnvioPdf';
import SolicitarBanca from './pages/SolicitarBanca';
import PainelProfessor from './pages/PainelProfessor';
import AvaliacaoBanca from './pages/AvaliacaoBanca';
import PainelCoordenador from './pages/PainelCoordenador';
import Salas from './pages/Salas';
import Periodos from './pages/Periodos';
import Professores from './pages/Professores';
import Alunos from './pages/Alunos';
import AgendaBancas from './pages/AgendaBancas';
import type { Usuario } from './models/Usuario';

type UsuarioLogado = Pick<Usuario, 'id' | 'nome' | 'email' | 'perfil'>;

function App() {
  // recupera o usuário salvo no navegador
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(() => {
    const salvo = localStorage.getItem('usuario');
    if (salvo) {
      return JSON.parse(salvo) as UsuarioLogado;
    }
    return null;
  });

  function entrar(usuarioEncontrado: Usuario) {
    // guarda os dados do usuário sem a senha
    const usuarioLogado = {
      id: usuarioEncontrado.id,
      nome: usuarioEncontrado.nome,
      email: usuarioEncontrado.email,
      perfil: usuarioEncontrado.perfil,
    };
    localStorage.setItem('usuario', JSON.stringify(usuarioLogado));
    setUsuario(usuarioLogado);
  }

  function sair() {
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  if (usuario === null) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={entrar} />} />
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
    <div className="d-flex flex-column flex-md-row min-vh-100">
      <Sidebar perfil={usuario.perfil} />
      <div className="flex-grow-1 d-flex flex-column area-principal">
        <Navbar nome={usuario.nome} perfil={usuario.perfil} onSair={sair} />
        <main className="p-4 flex-grow-1">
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
        </main>
      </div>
    </div>
  );
}

export default App;
