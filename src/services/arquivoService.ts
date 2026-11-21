import { request } from './api';
import type { ArquivoTcc } from '../models/ArquivoTcc';

export const arquivoService = {
  listarPorTcc: (tccId: number) => request<ArquivoTcc[]>(`/arquivos?tccId=${tccId}`),
  criar: (dados: Omit<ArquivoTcc, 'id'>) =>
    request<ArquivoTcc>('/arquivos', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id: number, dados: Partial<ArquivoTcc>) =>
    request<ArquivoTcc>(`/arquivos/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
};
