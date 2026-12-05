import { request } from './api';
import type { Curso } from '../models/Curso';

export const cursoService = {
  listar: () => request<Curso[]>('/cursos'),
  criar: (dados: Omit<Curso, 'id'>) =>
    request<Curso>('/cursos', { method: 'POST', body: JSON.stringify(dados) }),
};
