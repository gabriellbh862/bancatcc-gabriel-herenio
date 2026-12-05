import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import type { Aluno } from '../models/Aluno';
import type { Curso } from '../models/Curso';
import type { Usuario } from '../models/Usuario';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { criarUsuarioComVinculo, usuarioService } from '../services/usuarioService';

export default function Alunos({ coordenadorId }: { coordenadorId: number }) {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    Promise.all([cursoService.listar(), alunoService.listar(), usuarioService.listar()])
      .then(([cursos, alunos, usuarios]) => {
        setCursos(cursos);
        setAlunos(alunos);
        setUsuarios(usuarios);
        setCarregando(false);
      })
      .catch(() => setErro('Não foi possível carregar os cadastros. Confira se a API está rodando e recarregue a página.'));
  }, []);

  async function salvarCurso(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (salvando) return;
    const formulario = e.currentTarget;
    const dados = new FormData(formulario);
    const nome = String(dados.get('nome')).trim();
    const codigo = String(dados.get('codigo')).trim().toUpperCase();
    setSucesso('');
    setErro('');
    if (!nome || !codigo) {
      setErro('Informe o nome e o código do curso.');
      return;
    }
    if (cursos.some((curso) => curso.codigo.toUpperCase() === codigo)) {
      setErro('Já existe um curso com esse código.');
      return;
    }
    setSalvando(true);
    try {
      const curso = await cursoService.criar({ nome, codigo, coordenadorId });
      setCursos((lista) => [...lista, curso]);
      formulario.reset();
      setSucesso('Curso cadastrado. Agora você pode selecioná-lo no cadastro de aluno.');
    } catch {
      setErro('Não foi possível salvar o curso.');
    } finally {
      setSalvando(false);
    }
  }

  async function salvarAluno(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (salvando) return;
    const formulario = e.currentTarget;
    const dados = new FormData(formulario);
    const nome = String(dados.get('nome')).trim();
    const email = String(dados.get('email')).trim();
    const senha = String(dados.get('senha'));
    const matricula = String(dados.get('matricula')).trim();
    const cursoId = Number(dados.get('cursoId'));
    setErro('');
    setSucesso('');
    if (!nome || !email || !senha.trim() || !matricula || !cursos.some((curso) => curso.id === cursoId)) {
      setErro('Preencha todos os campos e selecione um curso.');
      return;
    }

    setSalvando(true);
    try {
      const alunosAtuais = await alunoService.listar();
      if (alunosAtuais.some((aluno) => aluno.matricula === matricula && aluno.cursoId === cursoId)) {
        setErro('Já existe um aluno com essa matrícula neste curso.');
        return;
      }
      const { usuario, vinculo } = await criarUsuarioComVinculo({
        nome, email, senha, perfil: 'ALUNO', ativo: true, criadoEm: new Date().toISOString(),
      }, (usuarioId) => alunoService.criar({ usuarioId, cursoId, matricula }));
      setUsuarios((lista) => [...lista, usuario]);
      setAlunos((lista) => [...lista, vinculo]);
      formulario.reset();
      setSucesso('Aluno cadastrado. Ele já pode entrar com o e-mail e a senha informados.');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar o aluno.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div>
      <h2 className="mb-3">Alunos</h2>
      {erro && <Alert variant="danger">{erro}</Alert>}
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {!carregando && (
        <>
          <div className="row g-3 mb-3">
            <div className="col-lg-5">
              <Card title="Cadastrar curso">
                <form onSubmit={salvarCurso}>
                  <fieldset disabled={salvando}>
                    <label className="form-label" htmlFor="curso-nome">Nome do curso</label>
                    <input className="form-control mb-3" id="curso-nome" name="nome" required />
                    <label className="form-label" htmlFor="curso-codigo">Código do curso</label>
                    <input className="form-control mb-3" id="curso-codigo" name="codigo" required />
                    <Button type="submit">Salvar curso</Button>
                  </fieldset>
                </form>
              </Card>
            </div>
            <div className="col-lg-7">
              <Card title="Cadastrar aluno">
                {cursos.length === 0 && <p>Cadastre um curso para liberar o cadastro de alunos.</p>}
                <form onSubmit={salvarAluno}>
                  <fieldset disabled={salvando || cursos.length === 0}>
                    <label className="form-label" htmlFor="aluno-nome">Nome</label>
                    <input className="form-control mb-3" id="aluno-nome" name="nome" required />
                    <label className="form-label" htmlFor="aluno-email">E-mail</label>
                    <input className="form-control mb-3" id="aluno-email" name="email" type="email" required />
                    <label className="form-label" htmlFor="aluno-senha">Senha de acesso</label>
                    <input className="form-control mb-3" id="aluno-senha" name="senha" type="password" autoComplete="new-password" required />
                    <label className="form-label" htmlFor="aluno-matricula">Matrícula</label>
                    <input className="form-control mb-3" id="aluno-matricula" name="matricula" required />
                    <label className="form-label" htmlFor="aluno-curso">Curso</label>
                    <select className="form-select mb-3" id="aluno-curso" name="cursoId" required defaultValue="">
                      <option value="">Selecione...</option>
                      {cursos.map((curso) => <option key={curso.id} value={curso.id}>{curso.codigo} — {curso.nome}</option>)}
                    </select>
                    <Button type="submit">Salvar aluno</Button>
                  </fieldset>
                </form>
              </Card>
            </div>
          </div>
          <Card title="Alunos cadastrados">
            {alunos.length === 0 ? <p className="mb-0">Nenhum aluno cadastrado.</p> : (
              <div className="table-responsive">
                <table className="table mb-0">
                  <thead><tr><th>Nome</th><th>E-mail</th><th>Matrícula</th><th>Curso</th></tr></thead>
                  <tbody>
                    {alunos.map((aluno) => {
                      const usuario = usuarios.find((item) => item.id === aluno.usuarioId);
                      const curso = cursos.find((item) => item.id === aluno.cursoId);
                      return (
                        <tr key={aluno.id}>
                          <td>{usuario?.nome ?? 'Sem usuário vinculado'}</td>
                          <td>{usuario?.email}</td>
                          <td>{aluno.matricula}</td>
                          <td>{curso?.nome ?? 'Sem curso vinculado'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
      {carregando && !erro && <p>Carregando cadastros…</p>}
    </div>
  );
}
