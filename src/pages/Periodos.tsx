import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Table from '../components/Table';
import { periodoService } from '../services/periodoService';
import { tccService } from '../services/tccService';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';

export default function Periodos() {
  const [periodos, setPeriodos] = useState<PeriodoLetivo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const [idEmEdicao, setIdEmEdicao] = useState<number | null>(null);
  const [descricao, setDescricao] = useState('');
  const [inicioAgendamento, setInicioAgendamento] = useState('');
  const [fimAgendamento, setFimAgendamento] = useState('');
  const [prazoEnvioPreBanca, setPrazoEnvioPreBanca] = useState('');
  const [prazoEnvioVersaoFinal, setPrazoEnvioVersaoFinal] = useState('');
  const [erroDescricao, setErroDescricao] = useState('');
  const [erroInicio, setErroInicio] = useState('');
  const [erroFim, setErroFim] = useState('');
  const [erroPreBanca, setErroPreBanca] = useState('');
  const [erroVersaoFinal, setErroVersaoFinal] = useState('');

  // carrega os períodos
  useEffect(() => {
    periodoService
      .listar()
      .then((dados) => setPeriodos(dados))
      .catch(() => setErro('Erro ao carregar os períodos.'))
      .finally(() => setCarregando(false));
  }, []);

  function limparFormulario() {
    setIdEmEdicao(null);
    setDescricao('');
    setInicioAgendamento('');
    setFimAgendamento('');
    setPrazoEnvioPreBanca('');
    setPrazoEnvioVersaoFinal('');
    setErroDescricao('');
    setErroInicio('');
    setErroFim('');
    setErroPreBanca('');
    setErroVersaoFinal('');
  }

  function editar(periodo: PeriodoLetivo) {
    limparFormulario();
    setSucesso('');
    setErro('');
    setIdEmEdicao(periodo.id);
    setDescricao(periodo.descricao);
    setInicioAgendamento(periodo.inicioAgendamento);
    setFimAgendamento(periodo.fimAgendamento);
    setPrazoEnvioPreBanca(periodo.prazoEnvioPreBanca);
    setPrazoEnvioVersaoFinal(periodo.prazoEnvioVersaoFinal);
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSucesso('');
    setErro('');
    setErroDescricao('');
    setErroInicio('');
    setErroFim('');
    setErroPreBanca('');
    setErroVersaoFinal('');

    // valida os campos
    let valido = true;
    if (descricao === '') {
      setErroDescricao('Informe a descrição.');
      valido = false;
    }
    if (inicioAgendamento === '') {
      setErroInicio('Informe o início do agendamento.');
      valido = false;
    }
    if (fimAgendamento === '') {
      setErroFim('Informe o fim do agendamento.');
      valido = false;
    } else if (inicioAgendamento > fimAgendamento) {
      setErroFim('O fim não pode ser anterior ao início.');
      valido = false;
    }
    if (prazoEnvioPreBanca === '') {
      setErroPreBanca('Informe o prazo de envio da pré-banca.');
      valido = false;
    }
    if (prazoEnvioVersaoFinal === '') {
      setErroVersaoFinal('Informe o prazo de envio da versão final.');
      valido = false;
    }
    if (valido === false) {
      return;
    }

    const dados = {
      descricao: descricao,
      inicioAgendamento: inicioAgendamento,
      fimAgendamento: fimAgendamento,
      prazoEnvioPreBanca: prazoEnvioPreBanca,
      prazoEnvioVersaoFinal: prazoEnvioVersaoFinal,
    };

    try {
      if (idEmEdicao === null) {
        const periodoNovo = await periodoService.criar(dados);
        setPeriodos([...periodos, periodoNovo]);
        setSucesso('Período cadastrado com sucesso.');
      } else {
        const periodoAtualizado = await periodoService.atualizar(idEmEdicao, dados);
        const novaLista = periodos.map((periodo) => {
          if (periodo.id === periodoAtualizado.id) {
            return periodoAtualizado;
          }
          return periodo;
        });
        setPeriodos(novaLista);
        setSucesso('Período atualizado com sucesso.');
      }
      limparFormulario();
    } catch {
      setErro('Erro ao salvar o período.');
    }
  }

  async function excluir(periodo: PeriodoLetivo) {
    setSucesso('');
    setErro('');

    try {
      // verifica se o período está vinculado a um TCC
      const tccs = await tccService.listarPorPeriodo(periodo.id);
      if (tccs.length > 0) {
        setErro('Não é possível excluir o período, pois ele está vinculado a um TCC.');
        return;
      }

      if (window.confirm('Deseja excluir o período ' + periodo.descricao + '?')) {
        await periodoService.excluir(periodo.id);
        setPeriodos(periodos.filter((item) => item.id !== periodo.id));
        if (idEmEdicao === periodo.id) {
          limparFormulario();
        }
        setSucesso('Período excluído com sucesso.');
      }
    } catch {
      setErro('Erro ao excluir o período.');
    }
  }

  return (
    <div>
      <h2 className="mb-3">Períodos letivos</h2>
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {erro && <Alert variant="danger">{erro}</Alert>}

      <div className="row">
        <div className="col-lg-4">
          <Card title={idEmEdicao === null ? 'Cadastrar período' : 'Editar período'}>
            <form onSubmit={salvar} noValidate>
              <Input
                label="Descrição"
                name="descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex.: 2026-2"
                error={erroDescricao}
              />
              <Input
                label="Início do agendamento"
                type="date"
                name="inicioAgendamento"
                value={inicioAgendamento}
                onChange={(e) => setInicioAgendamento(e.target.value)}
                error={erroInicio}
              />
              <Input
                label="Fim do agendamento"
                type="date"
                name="fimAgendamento"
                value={fimAgendamento}
                onChange={(e) => setFimAgendamento(e.target.value)}
                error={erroFim}
              />
              <Input
                label="Prazo de envio da pré-banca"
                type="date"
                name="prazoEnvioPreBanca"
                value={prazoEnvioPreBanca}
                onChange={(e) => setPrazoEnvioPreBanca(e.target.value)}
                error={erroPreBanca}
              />
              <Input
                label="Prazo de envio da versão final"
                type="date"
                name="prazoEnvioVersaoFinal"
                value={prazoEnvioVersaoFinal}
                onChange={(e) => setPrazoEnvioVersaoFinal(e.target.value)}
                error={erroVersaoFinal}
              />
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
              { titulo: 'Descrição', campo: 'descricao' },
              { titulo: 'Início agend.', campo: 'inicioAgendamento' },
              { titulo: 'Fim agend.', campo: 'fimAgendamento' },
              { titulo: 'Prazo pré-banca', campo: 'prazoEnvioPreBanca' },
              { titulo: 'Prazo versão final', campo: 'prazoEnvioVersaoFinal' },
            ]}
            data={periodos}
            renderActions={(periodo) => (
              <div className="d-flex gap-2">
                <Button variant="outline-primary" size="sm" onClick={() => editar(periodo)}>
                  Editar
                </Button>
                <Button variant="danger" size="sm" onClick={() => excluir(periodo)}>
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
