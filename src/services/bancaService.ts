import { request } from './api';
import type { Banca, StatusBanca } from '../models/Banca';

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
