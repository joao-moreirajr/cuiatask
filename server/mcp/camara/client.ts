/**
 * Cliente REST para a API da Câmara dos Deputados
 * Baseado em: https://dadosabertos.camara.leg.br/
 */

import { 
  Deputado, 
  Votacao, 
  PresencaResumo, 
  Proposicao,
  SearchDeputadosParams,
  GetVotacoesDeputadoParams,
  GetPresencasDeputadoParams,
  BuscarProposicoesParams
} from './schemas';

const BASE_URL = 'https://dadosabertos.camara.leg.br/api/v2';

class CamaraClient {
  private async fetch<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(`${BASE_URL}${endpoint}`);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.dados || data;
  }

  /**
   * Busca deputados com filtros opcionais
   */
  async searchDeputados(params: SearchDeputadosParams = {}): Promise<Deputado[]> {
    const queryParams: Record<string, any> = {};
    
    if (params.nome) queryParams.nome = params.nome;
    if (params.uf) queryParams.siglaUf = params.uf;
    if (params.partido) queryParams.siglaPartido = params.partido;
    if (params.id) queryParams.id = params.id;

    return this.fetch<Deputado[]>('/deputados', queryParams);
  }

  /**
   * Obtém votações de um deputado específico
   */
  async getVotacoesDeputado(params: GetVotacoesDeputadoParams): Promise<Votacao[]> {
    const { id, limit = 20 } = params;
    
    // TODO: Implementar busca real de votações
    // Por enquanto retorna dados mockados
    return this.getMockVotacoes(id, limit);
  }

  /**
   * Obtém resumo de presenças de um deputado
   */
  async getPresencasDeputado(params: GetPresencasDeputadoParams): Promise<PresencaResumo[]> {
    const { id, ano } = params;
    
    // TODO: Implementar busca real de presenças
    // Por enquanto retorna dados mockados
    return this.getMockPresencas(id, ano);
  }

  /**
   * Busca proposições com filtros
   */
  async buscarProposicoes(params: BuscarProposicoesParams = {}): Promise<Proposicao[]> {
    const queryParams: Record<string, any> = {};
    
    if (params.termo) queryParams.ementa = params.termo;
    if (params.autorId) queryParams.autor = params.autorId;
    if (params.ano) queryParams.ano = params.ano;
    if (params.tipo) queryParams.siglaTipo = params.tipo;
    if (params.limit) queryParams.itens = params.limit;

    return this.fetch<Proposicao[]>('/proposicoes', queryParams);
  }

  /**
   * Obtém detalhes de um deputado específico
   */
  async getDeputado(id: number): Promise<Deputado> {
    const deputados = await this.searchDeputados({ id });
    if (deputados.length === 0) {
      throw new Error(`Deputado com ID ${id} não encontrado`);
    }
    return deputados[0];
  }

  // Métodos auxiliares para dados mockados (desenvolvimento)
  private getMockVotacoes(deputadoId: number, limit: number): Votacao[] {
    const votacoes: Votacao[] = [];
    const tiposVoto: Array<'Sim' | 'Não' | 'Abstenção' | 'Obstrução'> = ['Sim', 'Não', 'Abstenção', 'Obstrução'];
    
    for (let i = 0; i < limit; i++) {
      votacoes.push({
        id: i + 1,
        data: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
        hora: `${Math.floor(Math.random() * 24)}:${Math.floor(Math.random() * 60)}`,
        objVotacao: `Projeto de Lei ${Math.floor(Math.random() * 1000) + 1}/2024`,
        resumo: `Votação sobre projeto de lei relacionado à ${['saúde', 'educação', 'transporte', 'segurança'][Math.floor(Math.random() * 4)]}`,
        voto: tiposVoto[Math.floor(Math.random() * tiposVoto.length)],
        deputado: {
          id: deputadoId,
          nome: 'Deputado Mock',
          siglaPartido: 'PART',
          siglaUf: 'SP'
        }
      });
    }
    
    return votacoes;
  }

  private getMockPresencas(deputadoId: number, ano?: number): PresencaResumo[] {
    const anoAtual = ano || new Date().getFullYear();
    const presencas: PresencaResumo[] = [];
    
    for (let mes = 1; mes <= 12; mes++) {
      const totalSessoes = Math.floor(Math.random() * 20) + 10;
      const presencasMes = Math.floor(Math.random() * totalSessoes) + Math.floor(totalSessoes * 0.7);
      const ausencias = totalSessoes - presencasMes;
      
      presencas.push({
        ano: anoAtual,
        mes,
        totalSessoes,
        presencas: presencasMes,
        ausencias,
        percentualPresenca: Math.round((presencasMes / totalSessoes) * 100)
      });
    }
    
    return presencas;
  }
}

export const camaraClient = new CamaraClient();

