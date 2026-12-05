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

export async function criarUsuarioComVinculo<T>(
  dados: Omit<Usuario, 'id'>,
  criarVinculo: (usuarioId: number) => Promise<T>,
): Promise<{ usuario: Usuario; vinculo: T }> {
  const usuarios = await usuarioService.listar();
  if (usuarios.some((item) => item.email.toLowerCase() === dados.email.toLowerCase())) {
    throw new Error('Este e-mail já está cadastrado.');
  }

  const usuario = await usuarioService.criar(dados);
  try {
    const vinculo = await criarVinculo(usuario.id);
    return { usuario, vinculo };
  } catch {
    try {
      await usuarioService.excluir(usuario.id);
    } catch {
      throw new Error('O vínculo falhou e não foi possível desfazer a criação do usuário. Confira o cadastro antes de tentar novamente.');
    }
    throw new Error('Não foi possível criar o vínculo. A conta foi removida para permitir uma nova tentativa.');
  }
}
