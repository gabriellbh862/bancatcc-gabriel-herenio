export interface Avaliacao {
  id: number;
  membroBancaId: number;
  nota: number;
  parecer: string;
  exigeCorrecoes: boolean; // necessário para o RF14
  registradaEm: string;
}
