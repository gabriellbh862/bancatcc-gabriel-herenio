import { Link } from 'react-router-dom';
import Button from './Button';
import type { PerfilUsuario } from '../models/Usuario';

interface NavbarProps {
  nome: string;
  perfil: PerfilUsuario;
  onSair: () => void;
}

export default function Navbar({ nome, perfil, onSair }: NavbarProps) {
  return (
    <nav className="navbar bg-white border-bottom px-4 py-2">
      <Link className="navbar-brand text-muted fs-6 fw-normal" to="/">
        Sistema de Agendamento de Bancas
      </Link>
      <div className="d-flex align-items-center gap-3">
        <div className="text-end lh-sm">
          <div className="fw-semibold">{nome}</div>
          <small className="text-muted">{perfil}</small>
        </div>
        <Button variant="outline-secondary" size="sm" onClick={onSair}>Sair</Button>
      </div>
    </nav>
  );
}
