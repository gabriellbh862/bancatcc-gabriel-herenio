import { request } from './api';
import { membroBancaService } from './membroBancaService';
import type { Banca, StatusBanca } from '../models/Banca';
import type { MembroBanca } from '../models/MembroBanca';

export const bancaService = {
  // Sem status, lista todas as bancas
  listar: (status?: StatusBanca) => request<Banca[]>(status ? `/bancas?status=${status}` : '/bancas'),
  listarPorSala: (salaId: number) => request<Banca[]>(`/bancas?salaId=${salaId}`),
  listarPorTcc: (tccId: number) => request<Banca[]>(`/bancas?tccId=${tccId}`),
  buscarPorId: (id: number) => request<Banca>(`/bancas/${id}`),
  criar: (dados: Omit<Banca, 'id' | 'notaFinal' | 'resultado'>) =>
    request<Banca>('/bancas', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id: number, dados: Partial<Banca>) =>
    request<Banca>(`/bancas/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
};

export async function salvarSolicitacao(
  dados: Omit<Banca, 'id' | 'notaFinal' | 'resultado'>,
  membros: Omit<MembroBanca, 'id' | 'bancaId'>[],
  bancaExistente: Banca | undefined,
) {
  if (bancaExistente && (
    bancaExistente.status !== 'SOLICITADA' ||
    bancaExistente.arquivoAvaliadoId !== dados.arquivoAvaliadoId ||
    bancaExistente.dataHoraInicio !== dados.dataHoraInicio ||
    bancaExistente.duracaoMinutos !== dados.duracaoMinutos ||
    bancaExistente.modalidade !== dados.modalidade ||
    bancaExistente.salaId !== dados.salaId ||
    bancaExistente.linkRemoto !== dados.linkRemoto
  )) {
    throw new Error('Este TCC já possui uma solicitação ativa. Confira os dados da banca com o coordenador.');
  }

  const banca = bancaExistente ?? await bancaService.criar(dados);
  try {
    const cadastrados = await membroBancaService.listarPorBanca(banca.id);
    const corresponde = (a: Pick<MembroBanca, 'professorId' | 'papel'>, b: Pick<MembroBanca, 'professorId' | 'papel'>) =>
      a.professorId === b.professorId && a.papel === b.papel;

    if (cadastrados.some((atual) => !membros.some((membro) => corresponde(atual, membro)))) {
      throw new Error('A banca já possui membros diferentes dos escolhidos.');
    }

    for (const membro of membros) {
      if (!cadastrados.some((atual) => corresponde(atual, membro))) {
        await membroBancaService.criar({ ...membro, bancaId: banca.id });
      }
    }
  } catch (erro) {
    const detalhe = erro instanceof Error ? erro.message : 'A API não concluiu a gravação.';
    throw new Error(`A banca já foi registrada. Reenvie com os mesmos dados para concluir os membros. ${detalhe}`);
  }
}
