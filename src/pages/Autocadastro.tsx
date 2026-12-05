import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import type { Curso } from '../models/Curso';
import type { Titulacao } from '../models/Professor';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { professorService } from '../services/professorService';
import { criarUsuarioComVinculo } from '../services/usuarioService';

const titulacoes: Record<Titulacao, string> = {
  ESPECIALISTA: 'Especialista',
  MESTRE: 'Mestre',
  DOUTOR: 'Doutor',
};

export default function Autocadastro() {
  const [perfil, setPerfil] = useState<'ALUNO' | 'PROFESSOR'>('ALUNO');
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregandoCursos, setCarregandoCursos] = useState(true);
  const [falhaCursos, setFalhaCursos] = useState(false);
  const [externo, setExterno] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [concluido, setConcluido] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    cursoService.listar()
      .then(setCursos)
      .catch(() => setFalhaCursos(true))
      .finally(() => setCarregandoCursos(false));
  }, []);

  async function cadastrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (salvando) return;
    const dados = new FormData(e.currentTarget);
    const nome = String(dados.get('nome') ?? '').trim();
    const email = String(dados.get('email') ?? '').trim();
    const senha = String(dados.get('senha') ?? '');
    setErro('');
    if (!nome || !email || !senha.trim()) {
      setErro('Informe seu nome, e-mail e senha.');
      return;
    }
    if (senha !== dados.get('confirmaSenha')) {
      setErro('As senhas precisam ser iguais.');
      return;
    }

    const conta = { nome, email, senha, perfil, ativo: true, criadoEm: new Date().toISOString() };
    setSalvando(true);
    try {
      if (perfil === 'ALUNO') {
        const matricula = String(dados.get('matricula') ?? '').trim();
        const cursoId = Number(dados.get('cursoId'));
        if (!matricula || !cursos.some((curso) => curso.id === cursoId)) {
          setErro('Informe a matrícula e selecione um curso.');
          return;
        }
        const alunos = await alunoService.listar();
        if (alunos.some((aluno) => aluno.cursoId === cursoId && aluno.matricula === matricula)) {
          setErro('Esta matrícula já está cadastrada neste curso.');
          return;
        }
        await criarUsuarioComVinculo(conta, (usuarioId) =>
          alunoService.criar({ usuarioId, cursoId, matricula }),
        );
      } else {
        const siape = String(dados.get('siape') ?? '').trim();
        const titulacao = dados.get('titulacao') as Titulacao;
        const areaAtuacao = String(dados.get('areaAtuacao') ?? '').trim();
        const instituicaoOrigem = String(dados.get('instituicaoOrigem') ?? '').trim();
        if (!siape || !Object.hasOwn(titulacoes, titulacao) || !areaAtuacao || (externo && !instituicaoOrigem)) {
          setErro('Preencha os dados profissionais obrigatórios.');
          return;
        }
        const professores = await professorService.listar();
        if (professores.some((professor) => professor.siape === siape)) {
          setErro('Este SIAPE já está cadastrado.');
          return;
        }
        await criarUsuarioComVinculo(conta, (usuarioId) =>
          professorService.criar({
            usuarioId,
            siape,
            titulacao,
            areaAtuacao,
            externo,
            ...(externo ? { instituicaoOrigem } : {}),
          }),
        );
      }
      setConcluido(true);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível criar a conta.');
    } finally {
      setSalvando(false);
    }
  }

  const cursosIndisponiveis = perfil === 'ALUNO' && (carregandoCursos || cursos.length === 0);

  return (
    <main className="container py-4">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <Card title="Criar conta no BancaTCC">
            {concluido ? (
              <>
                <Alert variant="success">Conta criada. Entre com o e-mail e a senha escolhidos.</Alert>
                <Link className="btn btn-primary" to="/login">Ir para o login</Link>
              </>
            ) : (
              <>
                {erro && <Alert variant="danger">{erro}</Alert>}
                <form onSubmit={cadastrar}>
                  <fieldset disabled={salvando}>
                    <label className="form-label" htmlFor="cadastro-perfil">Perfil</label>
                    <select
                      className="form-select mb-3"
                      id="cadastro-perfil"
                      value={perfil}
                      onChange={(e) => {
                        setPerfil(e.target.value === 'PROFESSOR' ? 'PROFESSOR' : 'ALUNO');
                        setErro('');
                      }}
                    >
                      <option value="ALUNO">Aluno</option>
                      <option value="PROFESSOR">Professor</option>
                    </select>

                    <label className="form-label" htmlFor="cadastro-nome">Nome</label>
                    <input className="form-control mb-3" id="cadastro-nome" name="nome" autoComplete="name" required />
                    <label className="form-label" htmlFor="cadastro-email">E-mail</label>
                    <input className="form-control mb-3" id="cadastro-email" name="email" type="email" autoComplete="email" required />
                    <label className="form-label" htmlFor="cadastro-senha">Senha</label>
                    <input className="form-control mb-3" id="cadastro-senha" name="senha" type="password" autoComplete="new-password" required />
                    <label className="form-label" htmlFor="cadastro-confirma">Confirmar senha</label>
                    <input className="form-control mb-3" id="cadastro-confirma" name="confirmaSenha" type="password" autoComplete="new-password" required />

                    {perfil === 'ALUNO' ? (
                      <>
                        <label className="form-label" htmlFor="cadastro-matricula">Matrícula</label>
                        <input className="form-control mb-3" id="cadastro-matricula" name="matricula" required />
                        <label className="form-label" htmlFor="cadastro-curso">Curso</label>
                        <select className="form-select mb-3" id="cadastro-curso" name="cursoId" defaultValue="" required disabled={cursosIndisponiveis}>
                          <option value="">Selecione...</option>
                          {cursos.map((curso) => (
                            <option key={curso.id} value={curso.id}>{curso.codigo} — {curso.nome}</option>
                          ))}
                        </select>
                        {carregandoCursos && <p>Carregando cursos…</p>}
                        {falhaCursos && <Alert variant="danger">Não foi possível carregar os cursos. Confira se a API está rodando e recarregue a página.</Alert>}
                        {!carregandoCursos && !falhaCursos && cursos.length === 0 && (
                          <p>Peça ao coordenador para cadastrar o seu curso antes de criar a conta.</p>
                        )}
                      </>
                    ) : (
                      <>
                        <label className="form-label" htmlFor="cadastro-siape">SIAPE</label>
                        <input className="form-control mb-3" id="cadastro-siape" name="siape" required />
                        <label className="form-label" htmlFor="cadastro-titulacao">Titulação</label>
                        <select className="form-select mb-3" id="cadastro-titulacao" name="titulacao" defaultValue="" required>
                          <option value="">Selecione...</option>
                          {Object.entries(titulacoes).map(([valor, rotulo]) => (
                            <option key={valor} value={valor}>{rotulo}</option>
                          ))}
                        </select>
                        <label className="form-label" htmlFor="cadastro-area">Área de atuação</label>
                        <input className="form-control mb-3" id="cadastro-area" name="areaAtuacao" required />
                        <div className="form-check mb-3">
                          <input className="form-check-input" id="cadastro-externo" type="checkbox" checked={externo} onChange={(e) => setExterno(e.target.checked)} />
                          <label className="form-check-label" htmlFor="cadastro-externo">Professor externo</label>
                        </div>
                        {externo && (
                          <>
                            <label className="form-label" htmlFor="cadastro-instituicao">Instituição de origem</label>
                            <input className="form-control mb-3" id="cadastro-instituicao" name="instituicaoOrigem" required />
                          </>
                        )}
                      </>
                    )}

                    <Button type="submit" disabled={salvando || cursosIndisponiveis}>
                      {salvando ? 'Criando conta…' : 'Criar conta'}
                    </Button>
                  </fieldset>
                </form>
                <Link className="d-inline-block mt-3" to="/login">Voltar para o login</Link>
              </>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}
