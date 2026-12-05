import { Link } from 'react-router-dom';
import Card from '../components/Card';

export default function PainelCoordenador() {
  return (
    <div>
      <h2 className="mb-3">Painel do Coordenador</h2>
      <p className="text-muted mb-4">Selecione uma área para gerenciar.</p>

      <div className="row g-3">
        <div className="col-md-6">
          <Card title="Agenda de bancas">
            <p className="text-muted">Confirme, reagende ou cancele bancas solicitadas.</p>
            <Link className="btn btn-primary btn-sm" to="/coordenador/bancas">
              Acessar agenda
            </Link>
          </Card>
        </div>

        <div className="col-md-6">
          <Card title="Salas">
            <p className="text-muted">Cadastre e gerencie as salas disponíveis para defesas.</p>
            <Link className="btn btn-primary btn-sm" to="/coordenador/salas">
              Gerenciar salas
            </Link>
          </Card>
        </div>

        <div className="col-md-6">
          <Card title="Períodos letivos">
            <p className="text-muted">Defina as janelas de agendamento e os prazos de envio.</p>
            <Link className="btn btn-primary btn-sm" to="/coordenador/periodos">
              Gerenciar períodos
            </Link>
          </Card>
        </div>

        <div className="col-md-6">
          <Card title="Professores">
            <p className="text-muted">Cadastre docentes internos e membros externos.</p>
            <Link className="btn btn-primary btn-sm" to="/coordenador/professores">
              Gerenciar professores
            </Link>
          </Card>
        </div>
        <div className="col-md-6">
          <Card title="Alunos">
            <p className="text-muted">Cadastre cursos e crie contas para os alunos.</p>
            <Link className="btn btn-primary btn-sm" to="/coordenador/alunos">
              Gerenciar alunos
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
