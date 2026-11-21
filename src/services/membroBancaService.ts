import { request } from './api';
import type { MembroBanca } from '../models/MembroBanca';

export const membroBancaService = {
  listarPorBanca: (bancaId: number) => request<MembroBanca[]>(`/membrosBanca?bancaId=${bancaId}`),
  listarPorProfessor: (professorId: number) =>
    request<MembroBanca[]>(`/membrosBanca?professorId=${professorId}`),
  criar: (dados: Omit<MembroBanca, 'id'>) =>
    request<MembroBanca>('/membrosBanca', { method: 'POST', body: JSON.stringify(dados) }),
};
