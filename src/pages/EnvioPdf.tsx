import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import FileInput from '../components/FileInput';
import Select from '../components/Select';
import Table from '../components/Table';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { tccService } from '../services/tccService';
import type { ArquivoTcc, StatusArquivo, TipoArquivo } from '../models/ArquivoTcc';
import type { Tcc } from '../models/Tcc';

interface EnvioPdfProps {
  usuarioId: number;
}

const TAMANHO_MAXIMO = 20 * 1024 * 1024;

export default function EnvioPdf({ usuarioId }: EnvioPdfProps) {
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [arquivos, setArquivos] = useState<ArquivoTcc[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const [tccId, setTccId] = useState('');
  const [tipo, setTipo] = useState('');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erroTcc, setErroTcc] = useState('');
  const [erroTipo, setErroTipo] = useState('');
  const [erroArquivo, setErroArquivo] = useState('');

  // carrega os TCCs do aluno e o histórico do primeiro TCC
  useEffect(() => {
    alunoService
      .buscarPorUsuarioId(usuarioId)
      .then((alunoEncontrado) => {
        if (alunoEncontrado) {
          return tccService.listarPorAluno(alunoEncontrado.id);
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
    const novoId = e.target.value;
    setTccId(novoId);
    setErroTcc('');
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

  function aoSelecionarArquivo(e: ChangeEvent<HTMLInputElement>) {
    setErroArquivo('');
    if (e.target.files && e.target.files.length > 0) {
      setArquivo(e.target.files[0]);
    } else {
      setArquivo(null);
    }
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (carregando || enviando) {
      return;
    }

    const formulario = e.currentTarget;
    setSucesso('');
    setErro('');
    setErroTcc('');
    setErroTipo('');
    setErroArquivo('');

    // valida os campos e o arquivo PDF de até 20 MB
    let valido = true;
    if (tccId === '') {
      setErroTcc('Selecione o TCC.');
      valido = false;
    }
    if (tipo === '') {
      setErroTipo('Selecione o tipo de arquivo.');
      valido = false;
    }
    if (arquivo === null) {
      setErroArquivo('Selecione um arquivo PDF.');
      valido = false;
    } else {
      if (arquivo.type !== 'application/pdf') {
        setErroArquivo('Apenas arquivos PDF são permitidos.');
        valido = false;
      } else if (arquivo.size > TAMANHO_MAXIMO) {
        setErroArquivo('O arquivo deve ter no máximo 20 MB.');
        valido = false;
      }
    }
    if (valido === false || arquivo === null) {
      return;
    }

    // calcula a próxima versão a partir da maior existente para o TCC selecionado
    const tccSelecionadoId = Number(tccId);
    let maiorVersao = 0;
    for (const item of arquivos) {
      if (item.tccId === tccSelecionadoId && item.versao > maiorVersao) {
        maiorVersao = item.versao;
      }
    }

    const dados: Omit<ArquivoTcc, 'id'> = {
      tccId: tccSelecionadoId,
      enviadoPorId: usuarioId,
      tipo: tipo as TipoArquivo,
      versao: maiorVersao + 1,
      nomeOriginal: arquivo.name,
      mimeType: arquivo.type,
      tamanhoBytes: arquivo.size,
      enviadoEm: new Date().toISOString(),
      status: 'PENDENTE',
    };

    setEnviando(true);
    try {
      const arquivoNovo = await arquivoService.criar(dados);
      setArquivos([...arquivos, arquivoNovo]);
      setSucesso('Arquivo enviado com sucesso.');
      setTipo('');
      setArquivo(null);
      formulario.reset();
    } catch {
      setErro('Erro ao enviar o arquivo.');
    } finally {
      setEnviando(false);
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

  return (
    <div>
      <h2 className="mb-3">Envio do arquivo do TCC</h2>
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {erro && <Alert variant="danger">{erro}</Alert>}

      <div className="row">
        <div className="col-lg-5">
          <Card title="Enviar PDF">
            <form onSubmit={enviar} noValidate>
              <Select
                label="TCC"
                name="tccId"
                value={tccId}
                onChange={aoMudarTcc}
                options={opcoesTccs}
                error={erroTcc}
              />
              <Select
                label="Tipo de envio"
                name="tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                options={[
                  { value: 'PRE_BANCA', label: 'Pré-banca' },
                  { value: 'VERSAO_CORRIGIDA', label: 'Versão corrigida' },
                  { value: 'VERSAO_FINAL', label: 'Versão final' },
                ]}
                error={erroTipo}
              />
              <FileInput
                label="Arquivo PDF (máx. 20 MB)"
                name="arquivo"
                accept="application/pdf"
                onChange={aoSelecionarArquivo}
                error={erroArquivo}
              />
              <Button type="submit" disabled={carregando || enviando}>
                {enviando ? 'Enviando...' : 'Enviar arquivo'}
              </Button>
            </form>
          </Card>
        </div>

        <div className="col-lg-7">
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
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
