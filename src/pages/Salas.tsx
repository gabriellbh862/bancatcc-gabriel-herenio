import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Table from '../components/Table';
import { bancaService } from '../services/bancaService';
import { salaService } from '../services/salaService';
import type { Sala } from '../models/Sala';

export default function Salas() {
  const [salas, setSalas] = useState<Sala[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const [idEmEdicao, setIdEmEdicao] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [bloco, setBloco] = useState('');
  const [capacidade, setCapacidade] = useState('');
  const [possuiProjetor, setPossuiProjetor] = useState(false);
  const [erroNome, setErroNome] = useState('');
  const [erroBloco, setErroBloco] = useState('');
  const [erroCapacidade, setErroCapacidade] = useState('');

  // carrega as salas
  useEffect(() => {
    salaService
      .listar()
      .then((dados) => setSalas(dados))
      .catch(() => setErro('Erro ao carregar as salas.'))
      .finally(() => setCarregando(false));
  }, []);

  function limparFormulario() {
    setIdEmEdicao(null);
    setNome('');
    setBloco('');
    setCapacidade('');
    setPossuiProjetor(false);
    setErroNome('');
    setErroBloco('');
    setErroCapacidade('');
  }

  function editar(sala: Sala) {
    limparFormulario();
    setSucesso('');
    setErro('');
    setIdEmEdicao(sala.id);
    setNome(sala.nome);
    setBloco(sala.bloco);
    setCapacidade(String(sala.capacidade));
    setPossuiProjetor(sala.possuiProjetor);
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSucesso('');
    setErro('');
    setErroNome('');
    setErroBloco('');
    setErroCapacidade('');

    // valida os campos
    let valido = true;
    if (nome === '') {
      setErroNome('Informe o nome.');
      valido = false;
    }
    if (bloco === '') {
      setErroBloco('Informe o bloco.');
      valido = false;
    }
    if (Number(capacidade) <= 0) {
      setErroCapacidade('A capacidade deve ser maior que zero.');
      valido = false;
    }
    if (valido === false) {
      return;
    }

    const dados = {
      nome: nome,
      bloco: bloco,
      capacidade: Number(capacidade),
      possuiProjetor: possuiProjetor,
    };

    try {
      if (idEmEdicao === null) {
        const salaNova = await salaService.criar(dados);
        setSalas([...salas, salaNova]);
        setSucesso('Sala cadastrada com sucesso.');
      } else {
        const salaAtualizada = await salaService.atualizar(idEmEdicao, dados);
        const novaLista = salas.map((sala) => {
          if (sala.id === salaAtualizada.id) {
            return salaAtualizada;
          }
          return sala;
        });
        setSalas(novaLista);
        setSucesso('Sala atualizada com sucesso.');
      }
      limparFormulario();
    } catch {
      setErro('Erro ao salvar a sala.');
    }
  }

  async function excluir(sala: Sala) {
    setSucesso('');
    setErro('');

    try {
      // verifica se a sala está vinculada a uma banca
      const bancas = await bancaService.listarPorSala(sala.id);
      if (bancas.length > 0) {
        setErro('Não é possível excluir a sala, pois ela está vinculada a uma banca.');
        return;
      }

      if (window.confirm('Deseja excluir a sala ' + sala.nome + '?')) {
        await salaService.excluir(sala.id);
        setSalas(salas.filter((item) => item.id !== sala.id));
        if (idEmEdicao === sala.id) {
          limparFormulario();
        }
        setSucesso('Sala excluída com sucesso.');
      }
    } catch {
      setErro('Erro ao excluir a sala.');
    }
  }

  return (
    <div>
      <h2 className="mb-3">Salas</h2>
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {erro && <Alert variant="danger">{erro}</Alert>}

      <div className="row">
        <div className="col-lg-4">
          <Card title={idEmEdicao === null ? 'Cadastrar sala' : 'Editar sala'}>
            <form onSubmit={salvar} noValidate>
              <Input
                label="Nome"
                name="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                error={erroNome}
              />
              <Input
                label="Bloco"
                name="bloco"
                value={bloco}
                onChange={(e) => setBloco(e.target.value)}
                error={erroBloco}
              />
              <Input
                label="Capacidade"
                type="number"
                name="capacidade"
                value={capacidade}
                onChange={(e) => setCapacidade(e.target.value)}
                error={erroCapacidade}
              />
              <div className="form-check mb-3">
                <input
                  id="possuiProjetor"
                  type="checkbox"
                  className="form-check-input"
                  checked={possuiProjetor}
                  onChange={(e) => setPossuiProjetor(e.target.checked)}
                />
                <label htmlFor="possuiProjetor" className="form-check-label">
                  Possui projetor
                </label>
              </div>
              <div className="d-flex gap-2">
                <Button type="submit">Salvar</Button>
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
              { titulo: 'Nome', campo: 'nome' },
              { titulo: 'Bloco', campo: 'bloco' },
              { titulo: 'Capacidade', campo: 'capacidade' },
              {
                titulo: 'Projetor',
                campo: 'possuiProjetor',
                render: (sala) => (sala.possuiProjetor ? 'Sim' : 'Não'),
              },
            ]}
            data={salas}
            renderActions={(sala) => (
              <div className="d-flex gap-2">
                <Button variant="outline-primary" size="sm" onClick={() => editar(sala)}>
                  Editar
                </Button>
                <Button variant="danger" size="sm" onClick={() => excluir(sala)}>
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
