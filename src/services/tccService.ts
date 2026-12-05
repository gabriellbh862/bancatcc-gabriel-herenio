import { request } from './api';
import type { Tcc } from '../models/Tcc';

export const tccService = {
  listar: () => request<Tcc[]>('/tccs'),
  listarPorAluno: (alunoId: number) => request<Tcc[]>(`/tccs?alunoId=${alunoId}`),
  listarPorOrientador: (orientadorId: number) =>
    request<Tcc[]>(`/tccs?orientadorId=${orientadorId}`),
  listarPorCoorientador: (coorientadorId: number) =>
    request<Tcc[]>(`/tccs?coorientadorId=${coorientadorId}`),
  listarPorPeriodo: (periodoId: number) => request<Tcc[]>(`/tccs?periodoId=${periodoId}`),
  buscarPorId: (id: number) => request<Tcc>(`/tccs/${id}`),
  criar: (dados: Omit<Tcc, 'id'>) =>
    request<Tcc>('/tccs', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id: number, dados: Partial<Tcc>) =>
    request<Tcc>(`/tccs/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
  async liberarParaBanca(id: number): Promise<Tcc> {
    const atual = await tccService.buscarPorId(id);
    if (atual.status !== 'EM_ANDAMENTO') return atual;

    try {
      return await tccService.atualizar(id, { status: 'APTO_BANCA' });
    } catch (erro) {
      const salvo = await tccService.buscarPorId(id);
      if (salvo.status === 'EM_ANDAMENTO') throw erro;
      return salvo;
    }
  },
};
