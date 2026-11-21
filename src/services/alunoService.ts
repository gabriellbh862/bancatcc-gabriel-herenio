import { request } from './api';
import type { Aluno } from '../models/Aluno';

export const alunoService = {
  listar: () => request<Aluno[]>('/alunos'),
  buscarPorUsuarioId: async (usuarioId: number) => {
    const alunos = await request<Aluno[]>(`/alunos?usuarioId=${usuarioId}`);
    return alunos[0];
  },
};
