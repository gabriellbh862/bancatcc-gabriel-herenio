import { NavLink } from 'react-router-dom';
import type { PerfilUsuario } from '../models/Usuario';

interface SidebarProps {
  perfil: PerfilUsuario;
}

interface ItemMenu {
  texto: string;
  caminho: string;
}

const menus: Record<PerfilUsuario, ItemMenu[]> = {
  ALUNO: [
    { texto: 'Início', caminho: '/aluno' },
    { texto: 'Meu TCC / PDF', caminho: '/aluno/enviar-pdf' },
    { texto: 'Solicitar banca', caminho: '/aluno/solicitar-banca' },
  ],
  PROFESSOR: [
    { texto: 'Início', caminho: '/professor' },
    { texto: 'Orientandos', caminho: '/professor/orientandos' },
    { texto: 'Minhas bancas', caminho: '/professor/bancas' },
  ],
  COORDENADOR: [
    { texto: 'Início', caminho: '/coordenador' },
    { texto: 'Agenda de bancas', caminho: '/coordenador/bancas' },
    { texto: 'Salas', caminho: '/coordenador/salas' },
    { texto: 'Períodos letivos', caminho: '/coordenador/periodos' },
    { texto: 'Professores', caminho: '/coordenador/professores' },
    { texto: 'Alunos', caminho: '/coordenador/alunos' },
  ],
};

export default function Sidebar({ perfil }: SidebarProps) {
  return (
    <aside className="menu-lateral p-3 d-flex flex-column">
      <div className="text-white fw-bold fs-5 pb-3 mb-3 border-bottom border-secondary">
        BancaTCC
      </div>
      <ul className="nav nav-pills flex-column gap-1">
        {menus[perfil].map((item) => (
          <li className="nav-item" key={item.caminho}>
            <NavLink
              to={item.caminho}
              end
              className={({ isActive }) => `nav-link px-3 py-2 ${isActive ? 'active' : ''}`}
            >
              {item.texto}
            </NavLink>
          </li>
        ))}
      </ul>
      <small className="text-secondary mt-auto pt-3">v1.0</small>
    </aside>
  );
}
