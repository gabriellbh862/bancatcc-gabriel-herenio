import { request } from './api';
import type { Curso } from '../models/Curso';

export const cursoService = {
  listar: () => request<Curso[]>('/cursos'),
};
