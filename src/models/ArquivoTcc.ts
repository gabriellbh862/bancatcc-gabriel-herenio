export type TipoArquivo = 'PRE_BANCA' | 'VERSAO_CORRIGIDA' | 'VERSAO_FINAL';
export type StatusArquivo = 'PENDENTE' | 'APROVADO_ORIENTADOR' | 'REJEITADO' | 'PUBLICADO';

export interface ArquivoTcc {
  id: number;
  tccId: number;
  enviadoPorId: number;
  tipo: TipoArquivo;
  versao: number;
  nomeOriginal: string;
  mimeType: string;
  tamanhoBytes: number;
  enviadoEm: string;
  status: StatusArquivo;
  observacao?: string;
}
