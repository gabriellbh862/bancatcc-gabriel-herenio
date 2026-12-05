import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Table from '../components/Table';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import type { Banca, StatusBanca } from '../models/Banca';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';

export default function AgendaBancas() {
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const [bancaReagendamento, setBancaReagendamento] = useState<Banca | null>(null);
  const [novaDataHora, setNovaDataHora] = useState('');
  const [erroNovaDataHora, setErroNovaDataHora] = useState('');

  // carrega as bancas, os TCCs e as salas
  useEffect(() => {
    bancaService
      .listar()
      .then((listaBancas) => {
        setBancas(listaBancas);
        return tccService.listar();
      })
      .then((listaTccs) => {
        setTccs(listaTccs);
        return salaService.listar();
      })
      .then((listaSalas) => setSalas(listaSalas))
      .catch(() => setErro('Erro ao carregar as bancas.'))
      .finally(() => setCarregando(false));
  }, []);

  function tituloTcc(tccId: number) {
    const tcc = tccs.find((item) => item.id === tccId);
    if (!tcc) {
      return '';
    }
    return tcc.titulo;
  }

  function localBanca(banca: Banca) {
    if (banca.salaId) {
      const sala = salas.find((item) => item.id === banca.salaId);
      if (sala) {
        if (banca.linkRemoto) {
          return sala.nome + ' / ' + banca.linkRemoto;
        }
        return sala.nome;
      }
    }
    if (banca.linkRemoto) {
      return banca.linkRemoto;
    }
    return '-';
  }

  function corStatus(status: StatusBanca) {
    if (status === 'CONFIRMADA') {
      return 'primary';
    }
    if (status === 'REALIZADA') {
      return 'success';
    }
    if (status === 'CANCELADA') {
      return 'danger';
    }
    if (status === 'REAGENDADA') {
      return 'info';
    }
    return 'warning';
  }

  function atualizarListaBancas(bancaAtualizada: Banca) {
    if (filtroStatus !== '' && filtroStatus !== bancaAtualizada.status) {
      setBancas(bancas.filter((item) => item.id !== bancaAtualizada.id));
      return;
    }
    const novaLista = bancas.map((item) => {
      if (item.id === bancaAtualizada.id) {
        return bancaAtualizada;
      }
      return item;
    });
    setBancas(novaLista);
  }

  async function aoFiltrar(e: ChangeEvent<HTMLSelectElement>) {
    if (carregando || atualizando) {
      return;
    }

    const novoStatus = e.target.value;
    setFiltroStatus(novoStatus);
    setSucesso('');
    setErro('');
    setCarregando(true);

    try {
      const lista = await bancaService.listar(
        novoStatus ? (novoStatus as StatusBanca) : undefined,
      );
      setBancas(lista);
    } catch {
      setErro('Erro ao filtrar as bancas.');
    } finally {
      setCarregando(false);
    }
  }

  async function confirmar(banca: Banca) {
    if (carregando || atualizando) {
      return;
    }

    setSucesso('');
    setErro('');
    setAtualizando(true);

    try {
      const membros = await membroBancaService.listarPorBanca(banca.id);
      const titulares = membros.filter((membro) => membro.papel === 'PRESIDENTE' || membro.papel === 'AVALIADOR');
      if (titulares.length !== 3 ||
          titulares.filter((membro) => membro.papel === 'PRESIDENTE').length !== 1 ||
          new Set(titulares.map((membro) => membro.professorId)).size !== 3) {
        setErro('A banca precisa de um presidente e dois avaliadores distintos. Peça ao aluno para concluir a solicitação.');
        return;
      }

      // verifica conflito de horário na sala ignorando a própria banca e canceladas
      if (banca.salaId) {
        const bancasDaSala = await bancaService.listarPorSala(banca.salaId);
        const inicioBanca = new Date(banca.dataHoraInicio).getTime();
        const fimBanca = inicioBanca + banca.duracaoMinutos * 60000;

        for (const outra of bancasDaSala) {
          if (outra.id === banca.id || outra.status === 'CANCELADA') {
            continue;
          }
          const inicioOutra = new Date(outra.dataHoraInicio).getTime();
          const fimOutra = inicioOutra + outra.duracaoMinutos * 60000;
          if (inicioBanca < fimOutra && fimBanca > inicioOutra) {
            setErro('Conflito de horário na sala selecionada.');
            return;
          }
        }
      }

      const bancaAtualizada = await bancaService.atualizar(banca.id, { status: 'CONFIRMADA' });
      const tccAtualizado = await tccService.atualizar(banca.tccId, { status: 'AGENDADO' });
      atualizarListaBancas(bancaAtualizada);
      setTccs(tccs.map((item) => (item.id === tccAtualizado.id ? tccAtualizado : item)));
      setSucesso('Banca confirmada com sucesso.');
    } catch {
      setErro('Erro ao confirmar a banca.');
    } finally {
      setAtualizando(false);
    }
  }

  function abrirReagendamento(banca: Banca) {
    setSucesso('');
    setErro('');
    setBancaReagendamento(banca);
    setNovaDataHora(banca.dataHoraInicio.slice(0, 16));
    setErroNovaDataHora('');
  }

  async function salvarReagendamento(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (bancaReagendamento === null || carregando || atualizando) {
      return;
    }

    setErroNovaDataHora('');
    if (novaDataHora === '') {
      setErroNovaDataHora('Informe a nova data e horário.');
      return;
    }

    setAtualizando(true);
    try {
      // verifica conflito de horário na sala ignorando a própria banca e canceladas
      if (bancaReagendamento.salaId) {
        const bancasDaSala = await bancaService.listarPorSala(bancaReagendamento.salaId);
        const novoInicio = new Date(novaDataHora).getTime();
        const novoFim = novoInicio + bancaReagendamento.duracaoMinutos * 60000;

        for (const outra of bancasDaSala) {
          if (outra.id === bancaReagendamento.id || outra.status === 'CANCELADA') {
            continue;
          }
          const inicioOutra = new Date(outra.dataHoraInicio).getTime();
          const fimOutra = inicioOutra + outra.duracaoMinutos * 60000;
          if (novoInicio < fimOutra && novoFim > inicioOutra) {
            setErroNovaDataHora('Conflito de horário na sala selecionada.');
            return;
          }
        }
      }

      const bancaAtualizada = await bancaService.atualizar(bancaReagendamento.id, {
        dataHoraInicio: novaDataHora,
        status: 'REAGENDADA',
      });
      atualizarListaBancas(bancaAtualizada);
      setBancaReagendamento(null);
      setSucesso('Banca reagendada com sucesso.');
    } catch {
      setErro('Erro ao reagendar a banca.');
    } finally {
      setAtualizando(false);
    }
  }

  async function cancelar(banca: Banca) {
    if (carregando || atualizando) {
      return;
    }

    if (!window.confirm('Deseja cancelar esta banca?')) {
      return;
    }

    setSucesso('');
    setErro('');
    setAtualizando(true);

    try {
      const bancaAtualizada = await bancaService.atualizar(banca.id, { status: 'CANCELADA' });
      const tccAtualizado = await tccService.atualizar(banca.tccId, { status: 'APTO_BANCA' });
      atualizarListaBancas(bancaAtualizada);
      setTccs(tccs.map((item) => (item.id === tccAtualizado.id ? tccAtualizado : item)));
      setSucesso('Banca cancelada com sucesso.');
    } catch {
      setErro('Erro ao cancelar a banca.');
    } finally {
      setAtualizando(false);
    }
  }

  return (
    <div>
      <h2 className="mb-3">Agenda de bancas</h2>
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {erro && <Alert variant="danger">{erro}</Alert>}

      <Card title="Bancas cadastradas">
        <div className="row mb-3">
          <div className="col-md-4">
            <label htmlFor="filtroStatus" className="form-label">
              Filtrar por status
            </label>
            <select
              id="filtroStatus"
              className="form-select"
              value={filtroStatus}
              onChange={aoFiltrar}
            >
              <option value="">Todos</option>
              <option value="SOLICITADA">Solicitada</option>
              <option value="CONFIRMADA">Confirmada</option>
              <option value="REAGENDADA">Reagendada</option>
              <option value="REALIZADA">Realizada</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
          </div>
        </div>

        {carregando && <div className="spinner-border mb-3"></div>}

        <Table
          columns={[
            {
              titulo: 'TCC',
              campo: 'tccId',
              render: (banca) => tituloTcc(banca.tccId),
            },
            {
              titulo: 'Data e horário',
              campo: 'dataHoraInicio',
              render: (banca) => banca.dataHoraInicio.replace('T', ' ').slice(0, 16),
            },
            {
              titulo: 'Duração',
              campo: 'duracaoMinutos',
              render: (banca) => banca.duracaoMinutos + ' min',
            },
            { titulo: 'Modalidade', campo: 'modalidade' },
            {
              titulo: 'Local',
              campo: 'id',
              render: (banca) => localBanca(banca),
            },
            {
              titulo: 'Status',
              campo: 'status',
              render: (banca) => <Badge variant={corStatus(banca.status)}>{banca.status}</Badge>,
            },
          ]}
          data={bancas}
          renderActions={(banca) => {
            if (banca.status === 'REALIZADA' || banca.status === 'CANCELADA') {
              return null;
            }
            return (
              <div className="d-flex gap-2">
                {(banca.status === 'SOLICITADA' || banca.status === 'REAGENDADA') && (
                  <Button
                    variant="success"
                    size="sm"
                    disabled={carregando || atualizando}
                    onClick={() => confirmar(banca)}
                  >
                    Confirmar
                  </Button>
                )}
                <Button
                  variant="outline-primary"
                  size="sm"
                  disabled={carregando || atualizando}
                  onClick={() => abrirReagendamento(banca)}
                >
                  Reagendar
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={carregando || atualizando}
                  onClick={() => cancelar(banca)}
                >
                  Cancelar
                </Button>
              </div>
            );
          }}
        />
      </Card>

      <Modal
        show={bancaReagendamento !== null}
        title="Reagendar banca"
        onClose={() => setBancaReagendamento(null)}
      >
        <form onSubmit={salvarReagendamento} noValidate>
          <Input
            label="Nova data e horário"
            type="datetime-local"
            name="novaDataHora"
            value={novaDataHora}
            onChange={(e) => setNovaDataHora(e.target.value)}
            error={erroNovaDataHora}
          />
          <div className="d-flex gap-2">
            <Button type="submit" disabled={atualizando}>
              Salvar
            </Button>
            <Button variant="secondary" onClick={() => setBancaReagendamento(null)}>
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
