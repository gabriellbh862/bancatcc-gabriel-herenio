import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Table from '../components/Table';
import { membroBancaService } from '../services/membroBancaService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { criarUsuarioComVinculo, usuarioService } from '../services/usuarioService';
import type { Professor, Titulacao } from '../models/Professor';
import type { Usuario } from '../models/Usuario';

export default function Professores() {
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const [professorEmEdicao, setProfessorEmEdicao] = useState<Professor | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [siape, setSiape] = useState('');
  const [titulacao, setTitulacao] = useState('');
  const [areaAtuacao, setAreaAtuacao] = useState('');
  const [externo, setExterno] = useState(false);
  const [instituicaoOrigem, setInstituicaoOrigem] = useState('');
  const [erroNome, setErroNome] = useState('');
  const [erroEmail, setErroEmail] = useState('');
  const [erroSenha, setErroSenha] = useState('');
  const [erroSiape, setErroSiape] = useState('');
  const [erroTitulacao, setErroTitulacao] = useState('');
  const [erroArea, setErroArea] = useState('');
  const [erroInstituicao, setErroInstituicao] = useState('');

  // carrega os professores e os usuários
  useEffect(() => {
    professorService
      .listar()
      .then((dados) => {
        setProfessores(dados);
        return usuarioService.listar();
      })
      .then((dados) => setUsuarios(dados))
      .catch(() => setErro('Erro ao carregar os professores.'))
      .finally(() => setCarregando(false));
  }, []);

  function buscarUsuario(usuarioId: number) {
    return usuarios.find((usuario) => usuario.id === usuarioId);
  }

  function limparFormulario() {
    setProfessorEmEdicao(null);
    setNome('');
    setEmail('');
    setSenha('');
    setSiape('');
    setTitulacao('');
    setAreaAtuacao('');
    setExterno(false);
    setInstituicaoOrigem('');
    setErroNome('');
    setErroEmail('');
    setErroSenha('');
    setErroSiape('');
    setErroTitulacao('');
    setErroArea('');
    setErroInstituicao('');
  }

  function editar(professor: Professor) {
    limparFormulario();
    setSucesso('');
    setErro('');
    setProfessorEmEdicao(professor);
    const usuario = buscarUsuario(professor.usuarioId);
    if (usuario) {
      setNome(usuario.nome);
      setEmail(usuario.email);
    }
    setSiape(professor.siape);
    setTitulacao(professor.titulacao);
    setAreaAtuacao(professor.areaAtuacao);
    setExterno(professor.externo);
    if (professor.instituicaoOrigem) {
      setInstituicaoOrigem(professor.instituicaoOrigem);
    }
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (salvando) return;
    setSucesso('');
    setErro('');
    setErroNome('');
    setErroEmail('');
    setErroSenha('');
    setErroSiape('');
    setErroTitulacao('');
    setErroArea('');
    setErroInstituicao('');

    // valida os campos
    let valido = true;
    if (nome.trim() === '') {
      setErroNome('Informe o nome.');
      valido = false;
    }
    const emailCadastro = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailCadastro)) {
      setErroEmail('Informe um e-mail válido.');
      valido = false;
    } else {
      // verifica se o e-mail já está cadastrado
      for (const usuario of usuarios) {
        if (usuario.email.toLowerCase() === emailCadastro.toLowerCase()) {
          if (professorEmEdicao === null || usuario.id !== professorEmEdicao.usuarioId) {
            setErroEmail('Este e-mail já está cadastrado.');
            valido = false;
          }
        }
      }
    }
    if ((professorEmEdicao === null || senha !== '') && senha.trim() === '') {
      setErroSenha('Informe a senha de acesso.');
      valido = false;
    }
    if (siape.trim() === '') {
      setErroSiape('Informe o SIAPE.');
      valido = false;
    } else {
      // verifica se o SIAPE já está cadastrado
      for (const professor of professores) {
        if (professor.siape === siape) {
          if (professorEmEdicao === null || professor.id !== professorEmEdicao.id) {
            setErroSiape('Este SIAPE já está cadastrado.');
            valido = false;
          }
        }
      }
    }
    if (titulacao === '') {
      setErroTitulacao('Selecione a titulação.');
      valido = false;
    }
    if (areaAtuacao.trim() === '') {
      setErroArea('Informe a área de atuação.');
      valido = false;
    }
    if (externo && instituicaoOrigem.trim() === '') {
      setErroInstituicao('Informe a instituição de origem.');
      valido = false;
    }
    if (valido === false) {
      return;
    }

    // professor interno não tem instituição de origem
    let instituicao = '';
    if (externo) {
      instituicao = instituicaoOrigem;
    }

    setSalvando(true);
    try {
      if (professorEmEdicao === null) {
        const { usuario: usuarioNovo, vinculo: professorNovo } = await criarUsuarioComVinculo({
          nome: nome,
          email: emailCadastro,
          senha,
          perfil: 'PROFESSOR',
          ativo: true,
          criadoEm: new Date().toISOString(),
        }, (usuarioId) => professorService.criar({
          usuarioId,
          siape: siape,
          titulacao: titulacao as Titulacao,
          areaAtuacao: areaAtuacao,
          externo: externo,
          instituicaoOrigem: instituicao,
        }));
        setUsuarios([...usuarios, usuarioNovo]);
        setProfessores([...professores, professorNovo]);
        setSucesso('Professor cadastrado com sucesso.');
      } else {
        // atualiza o usuário e o professor
        const usuarioAtualizado = await usuarioService.atualizar(professorEmEdicao.usuarioId, {
          nome: nome,
          email: emailCadastro,
          ...(senha ? { senha } : {}),
        });
        const professorAtualizado = await professorService.atualizar(professorEmEdicao.id, {
          siape: siape,
          titulacao: titulacao as Titulacao,
          areaAtuacao: areaAtuacao,
          externo: externo,
          instituicaoOrigem: instituicao,
        });
        const novosUsuarios = usuarios.map((usuario) => {
          if (usuario.id === usuarioAtualizado.id) {
            return usuarioAtualizado;
          }
          return usuario;
        });
        const novosProfessores = professores.map((professor) => {
          if (professor.id === professorAtualizado.id) {
            return professorAtualizado;
          }
          return professor;
        });
        setUsuarios(novosUsuarios);
        setProfessores(novosProfessores);
        setSucesso('Professor atualizado com sucesso.');
      }
      limparFormulario();
    } catch (erroAoSalvar) {
      setErro(erroAoSalvar instanceof Error ? erroAoSalvar.message : 'Erro ao salvar o professor.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(professor: Professor) {
    setSucesso('');
    setErro('');

    try {
      // verifica se o professor está vinculado a um TCC ou a uma banca
      const orientados = await tccService.listarPorOrientador(professor.id);
      const coorientados = await tccService.listarPorCoorientador(professor.id);
      const membros = await membroBancaService.listarPorProfessor(professor.id);
      if (orientados.length > 0 || coorientados.length > 0 || membros.length > 0) {
        setErro('Não é possível excluir o professor, pois ele está vinculado a um TCC ou a uma banca.');
        return;
      }

      if (window.confirm('Deseja excluir este professor?')) {
        await professorService.excluir(professor.id);
        await usuarioService.excluir(professor.usuarioId);
        setProfessores(professores.filter((item) => item.id !== professor.id));
        setUsuarios(usuarios.filter((item) => item.id !== professor.usuarioId));
        if (professorEmEdicao !== null && professorEmEdicao.id === professor.id) {
          limparFormulario();
        }
        setSucesso('Professor excluído com sucesso.');
      }
    } catch {
      setErro('Erro ao excluir o professor.');
    }
  }

  return (
    <div>
      <h2 className="mb-3">Professores</h2>
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {erro && <Alert variant="danger">{erro}</Alert>}

      <div className="row">
        <div className="col-lg-4">
          <Card title={professorEmEdicao === null ? 'Cadastrar professor' : 'Editar professor'}>
            <form onSubmit={salvar} noValidate>
              <Input
                label="Nome"
                name="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                error={erroNome}
              />
              <Input
                label="E-mail"
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={erroEmail}
              />
              <Input
                label={professorEmEdicao === null ? 'Senha de acesso' : 'Nova senha (opcional)'}
                type="password"
                name="senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                error={erroSenha}
              />
              <Input
                label="SIAPE"
                name="siape"
                value={siape}
                onChange={(e) => setSiape(e.target.value)}
                error={erroSiape}
              />
              <Select
                label="Titulação"
                name="titulacao"
                value={titulacao}
                onChange={(e) => setTitulacao(e.target.value)}
                options={[
                  { value: 'ESPECIALISTA', label: 'Especialista' },
                  { value: 'MESTRE', label: 'Mestre' },
                  { value: 'DOUTOR', label: 'Doutor' },
                ]}
                error={erroTitulacao}
              />
              <Input
                label="Área de atuação"
                name="areaAtuacao"
                value={areaAtuacao}
                onChange={(e) => setAreaAtuacao(e.target.value)}
                error={erroArea}
              />
              <div className="form-check mb-3">
                <input
                  id="externo"
                  type="checkbox"
                  className="form-check-input"
                  checked={externo}
                  onChange={(e) => setExterno(e.target.checked)}
                />
                <label htmlFor="externo" className="form-check-label">
                  Membro externo
                </label>
              </div>
              {externo && (
                <Input
                  label="Instituição de origem"
                  name="instituicaoOrigem"
                  value={instituicaoOrigem}
                  onChange={(e) => setInstituicaoOrigem(e.target.value)}
                  error={erroInstituicao}
                />
              )}
              <div className="d-flex gap-2">
                <Button type="submit" disabled={salvando}>Salvar</Button>
                <Button variant="secondary" onClick={limparFormulario}>
                  Cancelar
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="col-lg-8">
          {carregando && <div className="spinner-border mb-3"></div>}
          <Table
            columns={[
              // nas colunas Nome e E-mail, o campo só serve como chave da coluna
              {
                titulo: 'Nome',
                campo: 'usuarioId',
                render: (professor) => buscarUsuario(professor.usuarioId)?.nome,
              },
              {
                titulo: 'E-mail',
                campo: 'id',
                render: (professor) => buscarUsuario(professor.usuarioId)?.email,
              },
              { titulo: 'SIAPE', campo: 'siape' },
              { titulo: 'Titulação', campo: 'titulacao' },
              { titulo: 'Área de atuação', campo: 'areaAtuacao' },
              {
                titulo: 'Origem',
                campo: 'externo',
                render: (professor) => {
                  if (professor.externo) {
                    return 'Externo (' + professor.instituicaoOrigem + ')';
                  }
                  return 'Interno';
                },
              },
            ]}
            data={professores}
            renderActions={(professor) => (
              <div className="d-flex gap-2">
                <Button variant="outline-primary" size="sm" onClick={() => editar(professor)}>
                  Editar
                </Button>
                <Button variant="danger" size="sm" onClick={() => excluir(professor)}>
                  Excluir
                </Button>
              </div>
            )}
          />
        </div>
      </div>
    </div>
  );
}
