import { request } from './api';
import type { Avaliacao } from '../models/Avaliacao';

export const avaliacaoService = {
  listar: () => request<Avaliacao[]>('/avaliacoes'),
  criar: (dados: Omit<Avaliacao, 'id'>) =>
    request<Avaliacao>('/avaliacoes', { method: 'POST', body: JSON.stringify(dados) }),
};
