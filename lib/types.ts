
export interface Vaga {
  id: string;
  titulo: string;
  requisitos_basicos: string;
  diferenciais: string;
  status: 'ABERTA' | 'FECHADA';
  criado_em: Date;
  candidatos?: Candidato[];
}

export interface Candidato {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  data_nascimento: Date;
  foto_url: string | null;
  curriculo_url: string;
  vaga_id: string;
  nota?: number | null;
  insight?: string | null;
  perguntas: string[];
  respostas: string[];
  avaliacao_ia?: string | null;
  nota_respostas?: number | null;
  token_resposta?: string | null;
  respondido_em?: Date | null;
  parecer_entrevista?: string | null;
  entrevista_realizada_em?: Date | null;
  status: 'AGUARDANDO' | 'SELECIONADO_PARA_ENTREVISTA';
  criado_em: Date;
  vaga?: Vaga;
}

export interface AIAnalysisResult {
  nota: number;
  insight: string;
  perguntas: string[];
}
