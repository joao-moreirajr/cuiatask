/**
 * Schemas TypeScript para as entidades da Câmara dos Deputados
 * Baseados na API oficial: https://dadosabertos.camara.leg.br/
 */

export interface Deputado {
  id: number;
  nome: string;
  siglaPartido: string;
  siglaUf: string;
  urlFoto: string;
  email?: string;
  dataNascimento?: string;
  dataFalecimento?: string;
  escolaridade?: string;
  municipioNascimento?: string;
  ufNascimento?: string;
}

export interface Votacao {
  id: number;
  data: string;
  hora: string;
  objVotacao: string;
  resumo: string;
  voto: 'Sim' | 'Não' | 'Abstenção' | 'Obstrução' | 'P-OD';
  deputado: {
    id: number;
    nome: string;
    siglaPartido: string;
    siglaUf: string;
  };
}

export interface PresencaResumo {
  ano: number;
  mes: number;
  totalSessoes: number;
  presencas: number;
  ausencias: number;
  percentualPresenca: number;
}

export interface Proposicao {
  id: number;
  tipo: string;
  numero: number;
  ano: number;
  ementa: string;
  dataApresentacao: string;
  status: {
    dataHora: string;
    sequencia: number;
    siglaOrgao: string;
    uriOrgao: string;
    uri: string;
  };
  autor: {
    id: number;
    nome: string;
    siglaPartido: string;
    siglaUf: string;
  };
  tema: string[];
}

export interface SearchDeputadosParams {
  nome?: string;
  uf?: string;
  partido?: string;
  id?: number;
}

export interface GetVotacoesDeputadoParams {
  id: number;
  limit?: number;
}

export interface GetPresencasDeputadoParams {
  id: number;
  ano?: number;
}

export interface BuscarProposicoesParams {
  termo?: string;
  autorId?: number;
  ano?: number;
  tipo?: string;
  limit?: number;
}

