import { request } from './api';
import type { Aluno } from '../models/Aluno';

export const alunoService = {
  listar: () => request<Aluno[]>('/alunos'),
  criar: (dados: Omit<Aluno, 'id'>) =>
    request<Aluno>('/alunos', { method: 'POST', body: JSON.stringify(dados) }),
  buscarPorUsuarioId: async (usuarioId: number) => {
    const alunos = await request<Aluno[]>(`/alunos?usuarioId=${usuarioId}`);
    return alunos[0];
  },
};
