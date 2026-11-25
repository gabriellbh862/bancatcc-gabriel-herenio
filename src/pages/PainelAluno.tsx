import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Table from '../components/Table';
import TextArea from '../components/TextArea';
import { alunoService } from '../services/alunoService';
import { bancaService } from '../services/bancaService';
import { periodoService } from '../services/periodoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import type { Aluno } from '../models/Aluno';
import type { Banca, ResultadoBanca } from '../models/Banca';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import type { Professor } from '../models/Professor';
import type { Tcc } from '../models/Tcc';
import type { Usuario } from '../models/Usuario';

interface PainelAlunoProps {
  usuarioId: number;
}

export default function PainelAluno({ usuarioId }: PainelAlunoProps) {
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [periodos, setPeriodos] = useState<PeriodoLetivo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const [titulo, setTitulo] = useState('');
  const [resumo, setResumo] = useState('');
  const [palavrasChave, setPalavrasChave] = useState('');
  const [orientadorId, setOrientadorId] = useState('');
  const [coorientadorId, setCoorientadorId] = useState('');
  const [periodoId, setPeriodoId] = useState('');
  const [erroTitulo, setErroTitulo] = useState('');
  const [erroResumo, setErroResumo] = useState('');
  const [erroPalavrasChave, setErroPalavrasChave] = useState('');
  const [erroOrientador, setErroOrientador] = useState('');
  const [erroPeriodo, setErroPeriodo] = useState('');

  // carrega o aluno, seus TCCs, os professores e os períodos
  useEffect(() => {
    alunoService
      .buscarPorUsuarioId(usuarioId)
      .then((alunoEncontrado) => {
        if (alunoEncontrado) {
          setAluno(alunoEncontrado);
          return tccService.listarPorAluno(alunoEncontrado.id);
        }
        return [];
      })
      .then((listaTccs) => {
        setTccs(listaTccs);
        return professorService.listar();
      })
      .then((listaProfessores) => {
        setProfessores(listaProfessores);
        return usuarioService.listar();
      })
      .then((listaUsuarios) => {
        setUsuarios(listaUsuarios);
        return periodoService.listar();
      })
      .then((listaPeriodos) => {
        setPeriodos(listaPeriodos);
        return bancaService.listar();
      })
      .then((listaBancas) => setBancas(listaBancas))
      .catch(() => setErro('Erro ao carregar os dados.'))
      .finally(() => setCarregando(false));
  }, [usuarioId]);

  function nomeProfessor(professorId: number) {
    const professor = professores.find((item) => item.id === professorId);
    if (!professor) {
      return '';
    }
    const usuario = usuarios.find((item) => item.id === professor.usuarioId);
    if (!usuario) {
      return '';
    }
    return usuario.nome;
  }

  function descricaoPeriodo(id: number) {
    const periodo = periodos.find((item) => item.id === id);
    if (!periodo) {
      return '';
    }
    return periodo.descricao;
  }

  function bancaRealizada(tccId: number) {
    return bancas.find((item) => item.tccId === tccId && item.status === 'REALIZADA');
  }

  function corResultado(resultado: ResultadoBanca) {
    if (resultado === 'APROVADO') {
      return 'success';
    }
    if (resultado === 'APROVADO_COM_RESSALVAS') {
      return 'warning';
    }
    return 'danger';
  }

  function limparFormulario() {
    setTitulo('');
    setResumo('');
    setPalavrasChave('');
    setOrientadorId('');
    setCoorientadorId('');
    setPeriodoId('');
    setErroTitulo('');
    setErroResumo('');
    setErroPalavrasChave('');
    setErroOrientador('');
    setErroPeriodo('');
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSucesso('');
    setErro('');
    setErroTitulo('');
    setErroResumo('');
    setErroPalavrasChave('');
    setErroOrientador('');
    setErroPeriodo('');

    if (aluno === null) {
      setErro('Aluno não encontrado.');
      return;
    }

    // valida os campos obrigatórios
    let valido = true;
    if (titulo.trim() === '') {
      setErroTitulo('Informe o título.');
      valido = false;
    }
    if (resumo.trim() === '') {
      setErroResumo('Informe o resumo.');
      valido = false;
    }
    if (palavrasChave.trim() === '') {
      setErroPalavrasChave('Informe as palavras-chave.');
      valido = false;
    }
    if (orientadorId === '') {
      setErroOrientador('Selecione o orientador.');
      valido = false;
    }
    if (periodoId === '') {
      setErroPeriodo('Selecione o período letivo.');
      valido = false;
    }
    if (valido === false) {
      return;
    }

    const dados: Omit<Tcc, 'id'> = {
      alunoId: aluno.id,
      orientadorId: Number(orientadorId),
      periodoId: Number(periodoId),
      titulo: titulo.trim(),
      resumo: resumo.trim(),
      palavrasChave: palavrasChave.trim(),
      status: 'EM_ANDAMENTO',
      criadoEm: new Date().toISOString(),
    };
    if (coorientadorId !== '') {
      dados.coorientadorId = Number(coorientadorId);
    }

    try {
      const tccNovo = await tccService.criar(dados);
      setTccs([...tccs, tccNovo]);
      setSucesso('TCC cadastrado com sucesso.');
      limparFormulario();
    } catch {
      setErro('Erro ao cadastrar o TCC.');
    }
  }

  const opcoesProfessores = professores.map((professor) => ({
    value: String(professor.id),
    label: nomeProfessor(professor.id),
  }));

  const opcoesPeriodos = periodos.map((periodo) => ({
    value: String(periodo.id),
    label: periodo.descricao,
  }));

  return (
    <div>
      <h2 className="mb-3">Meu TCC</h2>
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {erro && <Alert variant="danger">{erro}</Alert>}

      <div className="row">
        <div className="col-lg-5">
          <Card title="Cadastrar TCC">
            <form onSubmit={salvar} noValidate>
              <Input
                label="Título"
                name="titulo"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                error={erroTitulo}
              />
              <TextArea
                label="Resumo"
                name="resumo"
                value={resumo}
                onChange={(e) => setResumo(e.target.value)}
                error={erroResumo}
              />
              <Input
                label="Palavras-chave"
                name="palavrasChave"
                value={palavrasChave}
                onChange={(e) => setPalavrasChave(e.target.value)}
                error={erroPalavrasChave}
              />
              <Select
                label="Orientador"
                name="orientadorId"
                value={orientadorId}
                onChange={(e) => setOrientadorId(e.target.value)}
                options={opcoesProfessores}
                error={erroOrientador}
              />
              <Select
                label="Coorientador (opcional)"
                name="coorientadorId"
                value={coorientadorId}
                onChange={(e) => setCoorientadorId(e.target.value)}
                options={opcoesProfessores}
              />
              <Select
                label="Período letivo"
                name="periodoId"
                value={periodoId}
                onChange={(e) => setPeriodoId(e.target.value)}
                options={opcoesPeriodos}
                error={erroPeriodo}
              />
              <Button type="submit">Salvar</Button>
            </form>
          </Card>
        </div>

        <div className="col-lg-7">
          {carregando && <div className="spinner-border mb-3"></div>}
          <Table
            columns={[
              { titulo: 'Título', campo: 'titulo' },
              {
                titulo: 'Orientador',
                campo: 'orientadorId',
                render: (tcc) => nomeProfessor(tcc.orientadorId),
              },
              {
                titulo: 'Coorientador',
                campo: 'coorientadorId',
                render: (tcc) => (tcc.coorientadorId ? nomeProfessor(tcc.coorientadorId) : '-'),
              },
              {
                titulo: 'Período',
                campo: 'periodoId',
                render: (tcc) => descricaoPeriodo(tcc.periodoId),
              },
              {
                titulo: 'Status',
                campo: 'status',
                render: (tcc) => <Badge>{tcc.status}</Badge>,
              },
              {
                titulo: 'Nota final',
                campo: 'id',
                render: (tcc) => {
                  const banca = bancaRealizada(tcc.id);
                  if (banca && banca.notaFinal !== undefined) {
                    return banca.notaFinal.toFixed(2);
                  }
                  return '-';
                },
              },
              {
                titulo: 'Resultado',
                campo: 'criadoEm',
                render: (tcc) => {
                  const banca = bancaRealizada(tcc.id);
                  if (banca && banca.resultado) {
                    return <Badge variant={corResultado(banca.resultado)}>{banca.resultado}</Badge>;
                  }
                  return '-';
                },
              },
            ]}
            data={tccs}
          />
        </div>
      </div>
    </div>
  );
}
