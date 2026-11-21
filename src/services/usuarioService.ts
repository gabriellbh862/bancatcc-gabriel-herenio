import { request } from './api';
import type { Usuario } from '../models/Usuario';

export const usuarioService = {
  // Login simulado: busca pelo e-mail e senha, sem criptografia
  login: async (email: string, senha: string) => {
    const usuarios = await request<Usuario[]>(
      `/usuarios?email=${encodeURIComponent(email)}&senha=${encodeURIComponent(senha)}&ativo=true`,
    );
    return usuarios[0];
  },
  listar: () => request<Usuario[]>('/usuarios'),
  buscarPorId: (id: number) => request<Usuario>(`/usuarios/${id}`),
  criar: (dados: Omit<Usuario, 'id'>) =>
    request<Usuario>('/usuarios', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id: number, dados: Partial<Usuario>) =>
    request<Usuario>(`/usuarios/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
  excluir: (id: number) => request<void>(`/usuarios/${id}`, { method: 'DELETE' }),
};
