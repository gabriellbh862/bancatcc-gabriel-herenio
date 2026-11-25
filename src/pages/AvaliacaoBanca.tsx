import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import TextArea from '../components/TextArea';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import type { Banca, ResultadoBanca } from '../models/Banca';
import type { MembroBanca } from '../models/MembroBanca';
import type { Tcc } from '../models/Tcc';

interface AvaliacaoBancaProps {
  usuarioId: number;
}

export default function AvaliacaoBanca({ usuarioId }: AvaliacaoBancaProps) {
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [meusMembros, setMeusMembros] = useState<MembroBanca[]>([]);
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const [bancaId, setBancaId] = useState('');
  const [nota, setNota] = useState('');
  const [parecer, setParecer] = useState('');
  const [exigeCorrecoes, setExigeCorrecoes] = useState(false);
  const [erroBanca, setErroBanca] = useState('');
  const [erroNota, setErroNota] = useState('');
  const [erroParecer, setErroParecer] = useState('');

  // carrega as bancas em que o professor participa, os TCCs e as avaliações
  useEffect(() => {
    professorService
      .buscarPorUsuarioId(usuarioId)
      .then((professorEncontrado) => {
        if (professorEncontrado) {
          return membroBancaService.listarPorProfessor(professorEncontrado.id);
        }
        return [];
      })
      .then((listaMembros) => {
        setMeusMembros(listaMembros);
        return bancaService.listar();
      })
      .then((listaBancas) => {
        setBancas(listaBancas);
        return tccService.listar();
      })
      .then((listaTccs) => setTccs(listaTccs))
      .catch(() => setErro('Erro ao carregar as bancas.'))
      .finally(() => setCarregando(false));
  }, [usuarioId]);

  function tituloTcc(tccId: number) {
    const tcc = tccs.find((item) => item.id === tccId);
    if (!tcc) {
      return '';
    }
    return tcc.titulo;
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

  // filtra apenas as bancas em que o professor participa
  const minhasBancas = bancas.filter((banca) =>
    meusMembros.some((membro) => membro.bancaId === banca.id),
  );

  const bancaSelecionada = minhasBancas.find((item) => item.id === Number(bancaId));
  const meuMembro = meusMembros.find((item) => item.bancaId === Number(bancaId));

  async function registrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (carregando || enviando) {
      return;
    }

    setSucesso('');
    setErro('');
    setErroBanca('');
    setErroNota('');
    setErroParecer('');

    // valida os campos obrigatórios
    let valido = true;
    if (bancaId === '') {
      setErroBanca('Selecione a banca.');
      valido = false;
    }

    const valorNota = Number(nota);
    if (nota.trim() === '' || Number.isNaN(valorNota) || valorNota < 0 || valorNota > 10) {
      setErroNota('A nota deve estar entre 0 e 10.');
      valido = false;
    }
    if (parecer.trim() === '') {
      setErroParecer('Informe o parecer.');
      valido = false;
    }
    if (valido === false) {
      return;
    }

    if (!bancaSelecionada || !meuMembro) {
      setErro('Você não participa desta banca.');
      return;
    }

    // permite avaliar bancas confirmadas ou, no caso de suplente, já realizadas
    if (bancaSelecionada.status !== 'CONFIRMADA') {
      if (bancaSelecionada.status !== 'REALIZADA' || meuMembro.papel !== 'SUPLENTE') {
        setErro('Esta banca não está disponível para avaliação.');
        return;
      }
    }

    setEnviando(true);
    try {
      // consulta as avaliações atuais na API antes de verificar duplicidade
      const avaliacoesAtuais = await avaliacaoService.listar();
      const jaAvaliou = avaliacoesAtuais.some((item) => item.membroBancaId === meuMembro.id);
      if (jaAvaliou) {
        setErro('Você já registrou sua avaliação para esta banca.');
        return;
      }

      await avaliacaoService.criar({
        membroBancaId: meuMembro.id,
        nota: valorNota,
        parecer: parecer.trim(),
        exigeCorrecoes: exigeCorrecoes,
        registradaEm: new Date().toISOString(),
      });
      const todasAvaliacoes = await avaliacaoService.listar();

      // calcula o resultado final quando todos os membros titulares já avaliaram
      if (bancaSelecionada.status === 'CONFIRMADA') {
        const membrosDaBanca = await membroBancaService.listarPorBanca(bancaSelecionada.id);
        const titulares = membrosDaBanca.filter(
          (membro) => membro.papel === 'PRESIDENTE' || membro.papel === 'AVALIADOR',
        );

        let soma = 0;
        let quantidadeAvaliadas = 0;
        let algumExigeCorrecoes = false;

        for (const titular of titulares) {
          const av = todasAvaliacoes.find((item) => item.membroBancaId === titular.id);
          if (av) {
            soma = soma + av.nota;
            quantidadeAvaliadas = quantidadeAvaliadas + 1;
            if (av.exigeCorrecoes) {
              algumExigeCorrecoes = true;
            }
          }
        }

        if (titulares.length > 0 && quantidadeAvaliadas === titulares.length) {
          const media = soma / titulares.length;
          let resultado: ResultadoBanca = 'APROVADO';
          if (media < 6) {
            resultado = 'REPROVADO';
          } else if (algumExigeCorrecoes) {
            resultado = 'APROVADO_COM_RESSALVAS';
          }

          const bancaAtualizada = await bancaService.atualizar(bancaSelecionada.id, {
            notaFinal: media,
            resultado: resultado,
            status: 'REALIZADA',
          });
          const tccAtualizado = await tccService.atualizar(bancaSelecionada.tccId, {
            status: resultado,
          });
          setBancas(
            bancas.map((item) => (item.id === bancaAtualizada.id ? bancaAtualizada : item)),
          );
          setTccs(tccs.map((item) => (item.id === tccAtualizado.id ? tccAtualizado : item)));
        }
      }

      setNota('');
      setParecer('');
      setExigeCorrecoes(false);
      setSucesso('Avaliação registrada com sucesso.');
    } catch {
      setErro('Erro ao registrar a avaliação.');
    } finally {
      setEnviando(false);
    }
  }

  const opcoesBancas = minhasBancas.map((banca) => ({
    value: String(banca.id),
    label: tituloTcc(banca.tccId) + ' (' + banca.status + ')',
  }));

  return (
    <div>
      <h2 className="mb-3">Avaliação da banca</h2>
      {carregando && <div className="spinner-border mb-3"></div>}
      {sucesso && <Alert variant="success">{sucesso}</Alert>}
      {erro && <Alert variant="danger">{erro}</Alert>}

      <div className="row">
        <div className="col-lg-6">
          <Card title="Registrar avaliação">
            <form onSubmit={registrar} noValidate>
              <Select
                label="Banca"
                name="bancaId"
                value={bancaId}
                onChange={(e) => setBancaId(e.target.value)}
                options={opcoesBancas}
                error={erroBanca}
              />
              <Input
                label="Nota (0 a 10)"
                type="number"
                name="nota"
                value={nota}
                onChange={(e) => setNota(e.target.value)}
                error={erroNota}
              />
              <TextArea
                label="Parecer"
                name="parecer"
                value={parecer}
                onChange={(e) => setParecer(e.target.value)}
                error={erroParecer}
              />
              <div className="form-check mb-3">
                <input
                  id="exigeCorrecoes"
                  type="checkbox"
                  className="form-check-input"
                  checked={exigeCorrecoes}
                  onChange={(e) => setExigeCorrecoes(e.target.checked)}
                />
                <label htmlFor="exigeCorrecoes" className="form-check-label">
                  Exige correções
                </label>
              </div>
              <Button type="submit" disabled={carregando || enviando}>
                {enviando ? 'Registrando...' : 'Registrar avaliação'}
              </Button>
            </form>
          </Card>
        </div>

        <div className="col-lg-6">
          {bancaSelecionada && (
            <Card title="Dados da banca">
              <p>
                <strong>TCC:</strong> {tituloTcc(bancaSelecionada.tccId)}
              </p>
              <p>
                <strong>Data e horário:</strong>{' '}
                {bancaSelecionada.dataHoraInicio.replace('T', ' ').slice(0, 16)}
              </p>
              <p>
                <strong>Status:</strong> <Badge>{bancaSelecionada.status}</Badge>
              </p>
              {meuMembro && (
                <p>
                  <strong>Meu papel:</strong> {meuMembro.papel}
                </p>
              )}
              {bancaSelecionada.notaFinal !== undefined && bancaSelecionada.resultado && (
                <>
                  <p>
                    <strong>Nota final:</strong> {bancaSelecionada.notaFinal.toFixed(2)}
                  </p>
                  <p className="mb-0">
                    <strong>Resultado:</strong>{' '}
                    <Badge variant={corResultado(bancaSelecionada.resultado)}>
                      {bancaSelecionada.resultado}
                    </Badge>
                  </p>
                </>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
