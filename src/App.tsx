import { useState } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AppRouter from './routes/AppRouter';
import type { UsuarioLogado } from './routes/AppRouter';
import type { Usuario } from './models/Usuario';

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
    return <AppRouter usuario={null} onLogin={entrar} />;
  }

  return (
    <div className="d-flex flex-column flex-md-row min-vh-100">
      <Sidebar perfil={usuario.perfil} />
      <div className="flex-grow-1 d-flex flex-column area-principal">
        <Navbar nome={usuario.nome} perfil={usuario.perfil} onSair={sair} />
        <main className="p-4 flex-grow-1">
          <AppRouter usuario={usuario} onLogin={entrar} />
        </main>
      </div>
    </div>
  );
}

export default App;
