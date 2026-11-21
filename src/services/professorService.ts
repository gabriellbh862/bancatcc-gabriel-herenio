import { request } from './api';
import type { Professor } from '../models/Professor';

export const professorService = {
  listar: () => request<Professor[]>('/professores'),
  buscarPorId: (id: number) => request<Professor>(`/professores/${id}`),
  buscarPorUsuarioId: async (usuarioId: number) => {
    const professores = await request<Professor[]>(`/professores?usuarioId=${usuarioId}`);
    return professores[0];
  },
  criar: (dados: Omit<Professor, 'id'>) =>
    request<Professor>('/professores', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id: number, dados: Partial<Professor>) =>
    request<Professor>(`/professores/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
  excluir: (id: number) => request<void>(`/professores/${id}`, { method: 'DELETE' }),
};
