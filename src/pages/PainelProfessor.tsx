import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Select from '../components/Select';
import Table from '../components/Table';
import { arquivoService } from '../services/arquivoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import type { ArquivoTcc, StatusArquivo } from '../models/ArquivoTcc';
import type { Tcc } from '../models/Tcc';

interface PainelProfessorProps {
  usuarioId: number;
}

export default function PainelProfessor({ usuarioId }: PainelProfessorProps) {
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [arquivos, setArquivos] = useState<ArquivoTcc[]>([]);
  const [tccId, setTccId] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  // carrega os TCCs orientados pelo professor e o histórico do primeiro TCC
  useEffect(() => {
    professorService
      .buscarPorUsuarioId(usuarioId)
      .then((professorEncontrado) => {
        if (professorEncontrado) {
          return tccService.listarPorOrientador(professorEncontrado.id);
        }
        return [];
      })
      .then((listaTccs) => {
        setTccs(listaTccs);
        if (listaTccs.length > 0) {
          const primeiroId = listaTccs[0].id;
          setTccId(String(primeiroId));
          return arquivoService.listarPorTcc(primeiroId);
        }
        return [];
      })
      .then((listaArquivos) => setArquivos(listaArquivos))
      .catch(() => setErro('Erro ao carregar os dados.'))
      .finally(() => setCarregando(false));
  }, [usuarioId]);

  async function aoMudarTcc(e: ChangeEvent<HTMLSelectElement>) {
    if (carregando || atualizando) {
      return;
    }

    const novoId = e.target.value;
    setTccId(novoId);
    setSucesso('');
    setErro('');
    setArquivos([]);

    if (novoId === '') {
      return;
    }

    setCarregando(true);
    try {
      const lista = await arquivoService.listarPorTcc(Number(novoId));
      setArquivos(lista);
    } catch {
      setErro('Erro ao carregar o histórico de versões.');
    } finally {
      setCarregando(false);
    }
  }

  async function aprovar(arquivo: ArquivoTcc) {
    if (carregando || atualizando) {
      return;
    }

    setSucesso('');
    setErro('');
    setAtualizando(true);

    let arquivoAprovado = arquivo.status === 'APROVADO_ORIENTADOR';
    try {
      if (!arquivoAprovado) {
        let arquivoAtualizado: ArquivoTcc;
        try {
          arquivoAtualizado = await arquivoService.atualizar(arquivo.id, {
            status: 'APROVADO_ORIENTADOR',
          });
        } catch {
          const historico = await arquivoService.listarPorTcc(arquivo.tccId);
          const salvo = historico.find((item) => item.id === arquivo.id);
          if (salvo?.status !== 'APROVADO_ORIENTADOR') {
            throw new Error('A aprovação do arquivo não foi confirmada.');
          }
          arquivoAtualizado = salvo;
        }
        arquivoAprovado = true;
        setArquivos((lista) => lista.map((item) => item.id === arquivo.id ? arquivoAtualizado : item));
      }

      if (arquivo.tipo === 'PRE_BANCA') {
        const tccAtualizado = await tccService.liberarParaBanca(arquivo.tccId);
        setTccs((lista) => lista.map((item) => item.id === tccAtualizado.id ? tccAtualizado : item));
      }

      setSucesso('Arquivo aprovado com sucesso.');
    } catch {
      setErro(arquivoAprovado
        ? 'O arquivo foi aprovado, mas não foi possível confirmar a liberação do TCC. Tente “Concluir liberação”.'
        : 'Não foi possível confirmar a aprovação do arquivo. Tente novamente.');
    } finally {
      setAtualizando(false);
    }
  }

  async function rejeitar(arquivo: ArquivoTcc) {
    if (carregando || atualizando) {
      return;
    }

    setSucesso('');
    setErro('');
    setAtualizando(true);

    try {
      const arquivoAtualizado = await arquivoService.atualizar(arquivo.id, {
        status: 'REJEITADO',
      });
      const novaListaArquivos = arquivos.map((item) => {
        if (item.id === arquivoAtualizado.id) {
          return arquivoAtualizado;
        }
        return item;
      });
      setArquivos(novaListaArquivos);
      setSucesso('Arquivo rejeitado com sucesso.');
    } catch {
      setErro('Erro ao rejeitar o arquivo.');
    } finally {
      setAtualizando(false);
    }
  }

  function corStatus(status: StatusArquivo) {
    if (status === 'APROVADO_ORIENTADOR') {
      return 'success';
    }
    if (status === 'REJEITADO') {
      return 'danger';
    }
    if (status === 'PUBLICADO') {
      return 'primary';
    }
    return 'warning';
  }

  const opcoesTccs = tccs.map((tcc) => ({
    value: String(tcc.id),
    label: tcc.titulo,
  }));

  const tccSelecionado = tccs.find((item) => item.id === Number(tccId));

  return (
    <div>
      <h2 className="mb-3">Painel do Professor</h2>
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {erro && <Alert variant="danger">{erro}</Alert>}

      <Card title="TCCs orientados">
        <Select
          label="TCC"
          name="tccId"
          value={tccId}
          onChange={aoMudarTcc}
          options={opcoesTccs}
        />
        {tccSelecionado && (
          <p className="mb-0">
            Status do TCC: <Badge>{tccSelecionado.status}</Badge>
          </p>
        )}
      </Card>

      <Card title="Histórico de versões">
        {carregando && <div className="spinner-border mb-3"></div>}
        <Table
          columns={[
            {
              titulo: 'Versão',
              campo: 'versao',
              render: (item) => 'v' + item.versao,
            },
            { titulo: 'Tipo', campo: 'tipo' },
            { titulo: 'Arquivo', campo: 'nomeOriginal' },
            {
              titulo: 'Tamanho',
              campo: 'tamanhoBytes',
              render: (item) => (item.tamanhoBytes / (1024 * 1024)).toFixed(2) + ' MB',
            },
            {
              titulo: 'Enviado em',
              campo: 'enviadoEm',
              render: (item) => item.enviadoEm.slice(0, 10),
            },
            {
              titulo: 'Status',
              campo: 'status',
              render: (item) => <Badge variant={corStatus(item.status)}>{item.status}</Badge>,
            },
          ]}
          data={arquivos}
          renderActions={(arquivo) => {
            if (arquivo.tipo === 'PRE_BANCA' &&
                arquivo.status === 'APROVADO_ORIENTADOR' &&
                tccSelecionado?.status === 'EM_ANDAMENTO') {
              return (
                <Button
                  variant="success"
                  size="sm"
                  disabled={carregando || atualizando}
                  onClick={() => aprovar(arquivo)}
                >
                  Concluir liberação
                </Button>
              );
            }
            if (arquivo.status !== 'PENDENTE') {
              return null;
            }
            return (
              <div className="d-flex gap-2">
                <Button
                  variant="success"
                  size="sm"
                  disabled={carregando || atualizando}
                  onClick={() => aprovar(arquivo)}
                >
                  Aprovar
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={carregando || atualizando}
                  onClick={() => rejeitar(arquivo)}
                >
                  Rejeitar
                </Button>
              </div>
            );
          }}
        />
      </Card>
    </div>
  );
}
