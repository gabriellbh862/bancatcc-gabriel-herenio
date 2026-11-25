import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import type { ArquivoTcc } from '../models/ArquivoTcc';
import type { Banca, ModalidadeBanca } from '../models/Banca';
import type { MembroBanca } from '../models/MembroBanca';
import type { Professor } from '../models/Professor';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';
import type { Usuario } from '../models/Usuario';

interface SolicitarBancaProps {
  usuarioId: number;
}

export default function SolicitarBanca({ usuarioId }: SolicitarBancaProps) {
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const [tccId, setTccId] = useState('');
  const [presidenteId, setPresidenteId] = useState('');
  const [avaliador1Id, setAvaliador1Id] = useState('');
  const [avaliador2Id, setAvaliador2Id] = useState('');
  const [suplenteId, setSuplenteId] = useState('');
  const [dataHoraInicio, setDataHoraInicio] = useState('');
  const [duracaoMinutos, setDuracaoMinutos] = useState('');
  const [modalidade, setModalidade] = useState('');
  const [salaId, setSalaId] = useState('');
  const [linkRemoto, setLinkRemoto] = useState('');

  const [erroTcc, setErroTcc] = useState('');
  const [erroPresidente, setErroPresidente] = useState('');
  const [erroAvaliador1, setErroAvaliador1] = useState('');
  const [erroAvaliador2, setErroAvaliador2] = useState('');
  const [erroSuplente, setErroSuplente] = useState('');
  const [erroDataHora, setErroDataHora] = useState('');
  const [erroDuracao, setErroDuracao] = useState('');
  const [erroModalidade, setErroModalidade] = useState('');
  const [erroSala, setErroSala] = useState('');
  const [erroLink, setErroLink] = useState('');

  // carrega os TCCs aptos do aluno, os professores e as salas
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
        const aptos = listaTccs.filter((tcc) => tcc.status === 'APTO_BANCA');
        setTccs(aptos);
        return professorService.listar();
      })
      .then((listaProfessores) => {
        setProfessores(listaProfessores);
        return usuarioService.listar();
      })
      .then((listaUsuarios) => {
        setUsuarios(listaUsuarios);
        return salaService.listar();
      })
      .then((listaSalas) => setSalas(listaSalas))
      .catch(() => setErro('Erro ao carregar os dados.'))
      .finally(() => setCarregando(false));
  }, [usuarioId]);

  function nomeProfessor(professor: Professor) {
    const usuario = usuarios.find((item) => item.id === professor.usuarioId);
    if (!usuario) {
      return '';
    }
    if (professor.externo) {
      return usuario.nome + ' (externo)';
    }
    return usuario.nome;
  }

  function limparErros() {
    setErroTcc('');
    setErroPresidente('');
    setErroAvaliador1('');
    setErroAvaliador2('');
    setErroSuplente('');
    setErroDataHora('');
    setErroDuracao('');
    setErroModalidade('');
    setErroSala('');
    setErroLink('');
  }

  function limparFormulario() {
    setTccId('');
    setPresidenteId('');
    setAvaliador1Id('');
    setAvaliador2Id('');
    setSuplenteId('');
    setDataHoraInicio('');
    setDuracaoMinutos('');
    setModalidade('');
    setSalaId('');
    setLinkRemoto('');
    limparErros();
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (carregando || enviando) {
      return;
    }

    setSucesso('');
    setErro('');
    limparErros();

    // valida os campos obrigatórios
    let valido = true;
    if (tccId === '') {
      setErroTcc('Selecione o TCC.');
      valido = false;
    }
    if (presidenteId === '') {
      setErroPresidente('Selecione o presidente.');
      valido = false;
    }
    if (avaliador1Id === '') {
      setErroAvaliador1('Selecione o primeiro avaliador.');
      valido = false;
    }
    if (avaliador2Id === '') {
      setErroAvaliador2('Selecione o segundo avaliador.');
      valido = false;
    }
    if (suplenteId === '') {
      setErroSuplente('Selecione o suplente.');
      valido = false;
    }
    if (dataHoraInicio === '') {
      setErroDataHora('Informe a data e o horário.');
      valido = false;
    }

    const duracao = Number(duracaoMinutos);
    if (duracaoMinutos.trim() === '' || !Number.isInteger(duracao) || duracao <= 0) {
      setErroDuracao('A duração deve ser um número inteiro maior que zero.');
      valido = false;
    }

    if (modalidade === '') {
      setErroModalidade('Selecione a modalidade.');
      valido = false;
    }
    if ((modalidade === 'PRESENCIAL' || modalidade === 'HIBRIDA') && salaId === '') {
      setErroSala('Selecione a sala.');
      valido = false;
    }
    if ((modalidade === 'REMOTA' || modalidade === 'HIBRIDA') && linkRemoto.trim() === '') {
      setErroLink('Informe o link remoto.');
      valido = false;
    }
    if (valido === false) {
      return;
    }

    // verifica se há professores repetidos na banca
    const escolhidos = [presidenteId, avaliador1Id, avaliador2Id, suplenteId];
    if (new Set(escolhidos).size < 4) {
      setErro('Não é permitido repetir professores na composição da banca.');
      return;
    }

    setEnviando(true);
    try {
      // impede nova solicitação se o TCC já tiver banca não cancelada
      const bancasDoTcc = await bancaService.listarPorTcc(Number(tccId));
      for (const banca of bancasDoTcc) {
        if (banca.status !== 'CANCELADA') {
          setErro('Este TCC já possui uma solicitação de banca ativa.');
          return;
        }
      }

      // busca a versão pré-banca aprovada de maior número
      const arquivosDoTcc = await arquivoService.listarPorTcc(Number(tccId));
      let arquivoAvaliado: ArquivoTcc | null = null;
      for (const arquivo of arquivosDoTcc) {
        if (arquivo.tipo === 'PRE_BANCA' && arquivo.status === 'APROVADO_ORIENTADOR') {
          if (arquivoAvaliado === null || arquivo.versao > arquivoAvaliado.versao) {
            arquivoAvaliado = arquivo;
          }
        }
      }
      if (arquivoAvaliado === null) {
        setErro('Este TCC não possui arquivo pré-banca aprovado pelo orientador.');
        return;
      }

      // verifica conflito de horários quando houver sala presencial
      if (modalidade === 'PRESENCIAL' || modalidade === 'HIBRIDA') {
        const bancasDaSala = await bancaService.listarPorSala(Number(salaId));
        const novoInicio = new Date(dataHoraInicio).getTime();
        const novoFim = novoInicio + duracao * 60000;

        for (const banca of bancasDaSala) {
          if (banca.status === 'CANCELADA') {
            continue;
          }
          const inicioExistente = new Date(banca.dataHoraInicio).getTime();
          const fimExistente = inicioExistente + banca.duracaoMinutos * 60000;
          if (novoInicio < fimExistente && novoFim > inicioExistente) {
            setErro('Conflito de horário na sala selecionada.');
            return;
          }
        }
      }

      // omite salaId em bancas remotas para não enviar null ao JSON Server
      const dadosBanca: Omit<Banca, 'id' | 'notaFinal' | 'resultado'> = {
        tccId: Number(tccId),
        arquivoAvaliadoId: arquivoAvaliado.id,
        dataHoraInicio: dataHoraInicio,
        duracaoMinutos: duracao,
        modalidade: modalidade as ModalidadeBanca,
        status: 'SOLICITADA',
        criadoEm: new Date().toISOString(),
      };
      if (modalidade === 'PRESENCIAL' || modalidade === 'HIBRIDA') {
        dadosBanca.salaId = Number(salaId);
      }
      if (modalidade === 'REMOTA' || modalidade === 'HIBRIDA') {
        dadosBanca.linkRemoto = linkRemoto.trim();
      }

      const bancaCriada = await bancaService.criar(dadosBanca);

      const membros: Omit<MembroBanca, 'id'>[] = [
        {
          bancaId: bancaCriada.id,
          professorId: Number(presidenteId),
          papel: 'PRESIDENTE',
          statusConvite: 'PENDENTE',
        },
        {
          bancaId: bancaCriada.id,
          professorId: Number(avaliador1Id),
          papel: 'AVALIADOR',
          statusConvite: 'PENDENTE',
        },
        {
          bancaId: bancaCriada.id,
          professorId: Number(avaliador2Id),
          papel: 'AVALIADOR',
          statusConvite: 'PENDENTE',
        },
        {
          bancaId: bancaCriada.id,
          professorId: Number(suplenteId),
          papel: 'SUPLENTE',
          statusConvite: 'PENDENTE',
        },
      ];
      for (const membro of membros) {
        await membroBancaService.criar(membro);
      }

      setSucesso('Solicitação de banca enviada com sucesso.');
      limparFormulario();
    } catch {
      setErro('Erro ao solicitar a banca.');
    } finally {
      setEnviando(false);
    }
  }

  const opcoesTccs = tccs.map((tcc) => ({
    value: String(tcc.id),
    label: tcc.titulo,
  }));

  const opcoesProfessores = professores.map((professor) => ({
    value: String(professor.id),
    label: nomeProfessor(professor),
  }));

  const opcoesSalas = salas.map((sala) => ({
    value: String(sala.id),
    label: sala.bloco + ' - ' + sala.nome + ' (' + sala.capacidade + ' lugares)',
  }));

  return (
    <div>
      <h2 className="mb-3">Solicitar agendamento de banca</h2>
      {carregando && <div className="spinner-border mb-3"></div>}
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {erro && <Alert variant="danger">{erro}</Alert>}

      <Card title="Dados da banca">
        <form onSubmit={salvar} noValidate>
          <div className="row">
            <div className="col-md-6">
              <Select
                label="TCC"
                name="tccId"
                value={tccId}
                onChange={(e) => setTccId(e.target.value)}
                options={opcoesTccs}
                error={erroTcc}
              />
              <Select
                label="Presidente"
                name="presidenteId"
                value={presidenteId}
                onChange={(e) => setPresidenteId(e.target.value)}
                options={opcoesProfessores}
                error={erroPresidente}
              />
              <Select
                label="Primeiro avaliador"
                name="avaliador1Id"
                value={avaliador1Id}
                onChange={(e) => setAvaliador1Id(e.target.value)}
                options={opcoesProfessores}
                error={erroAvaliador1}
              />
              <Select
                label="Segundo avaliador"
                name="avaliador2Id"
                value={avaliador2Id}
                onChange={(e) => setAvaliador2Id(e.target.value)}
                options={opcoesProfessores}
                error={erroAvaliador2}
              />
              <Select
                label="Suplente"
                name="suplenteId"
                value={suplenteId}
                onChange={(e) => setSuplenteId(e.target.value)}
                options={opcoesProfessores}
                error={erroSuplente}
              />
            </div>

            <div className="col-md-6">
              <Input
                label="Data e horário"
                type="datetime-local"
                name="dataHoraInicio"
                value={dataHoraInicio}
                onChange={(e) => setDataHoraInicio(e.target.value)}
                error={erroDataHora}
              />
              <Input
                label="Duração (minutos)"
                type="number"
                name="duracaoMinutos"
                value={duracaoMinutos}
                onChange={(e) => setDuracaoMinutos(e.target.value)}
                error={erroDuracao}
              />
              <Select
                label="Modalidade"
                name="modalidade"
                value={modalidade}
                onChange={(e) => setModalidade(e.target.value)}
                options={[
                  { value: 'PRESENCIAL', label: 'Presencial' },
                  { value: 'REMOTA', label: 'Remota' },
                  { value: 'HIBRIDA', label: 'Híbrida' },
                ]}
                error={erroModalidade}
              />
              {(modalidade === 'PRESENCIAL' || modalidade === 'HIBRIDA') && (
                <Select
                  label="Sala"
                  name="salaId"
                  value={salaId}
                  onChange={(e) => setSalaId(e.target.value)}
                  options={opcoesSalas}
                  error={erroSala}
                />
              )}
              {(modalidade === 'REMOTA' || modalidade === 'HIBRIDA') && (
                <Input
                  label="Link remoto"
                  name="linkRemoto"
                  value={linkRemoto}
                  onChange={(e) => setLinkRemoto(e.target.value)}
                  error={erroLink}
                />
              )}
            </div>
          </div>

          <Button type="submit" disabled={carregando || enviando}>
            {enviando ? 'Enviando...' : 'Enviar solicitação'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
