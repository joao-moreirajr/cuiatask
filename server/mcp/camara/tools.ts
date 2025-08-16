/**
 * Tools MCP tipadas para a Câmara dos Deputados
 * Exporta funções que podem ser chamadas pelo workflow NLU
 */

import { z } from 'zod';
import { camaraClient } from './client';

// Schemas de validação para as tools
const deputadoLookupSchema = z.object({
  nome: z.string().optional(),
  uf: z.string().optional(),
  partido: z.string().optional(),
  id: z.number().optional(),
});

const deputadoVotacoesSchema = z.object({
  id: z.number(),
  limit: z.number().optional().default(20),
});

const deputadoPresencasSchema = z.object({
  id: z.number(),
  ano: z.number().optional(),
});

const proposicoesBuscarSchema = z.object({
  termo: z.string().optional(),
  autorId: z.number().optional(),
  ano: z.number().optional(),
  tipo: z.string().optional(),
  limit: z.number().optional().default(20),
});

/**
 * Tool: camara.deputado.lookup
 * Busca deputados com filtros opcionais
 */
export const deputadoLookupTool = {
  name: 'camara.deputado.lookup',
  description: 'Busca deputados da Câmara por nome, UF, partido ou ID',
  inputSchema: deputadoLookupSchema,
  handler: async (input: z.infer<typeof deputadoLookupSchema>) => {
    try {
      const deputados = await camaraClient.searchDeputados(input);
      return {
        success: true,
        data: deputados,
        count: deputados.length,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
};

/**
 * Tool: camara.deputado.votacoes
 * Obtém votações de um deputado específico
 */
export const deputadoVotacoesTool = {
  name: 'camara.deputado.votacoes',
  description: 'Obtém histórico de votações de um deputado específico',
  inputSchema: deputadoVotacoesSchema,
  handler: async (input: z.infer<typeof deputadoVotacoesSchema>) => {
    try {
      const votacoes = await camaraClient.getVotacoesDeputado(input);
      return {
        success: true,
        data: votacoes,
        count: votacoes.length,
        deputadoId: input.id,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
};

/**
 * Tool: camara.deputado.presencas
 * Obtém resumo de presenças de um deputado
 */
export const deputadoPresencasTool = {
  name: 'camara.deputado.presencas',
  description: 'Obtém resumo de presenças em sessões de um deputado',
  inputSchema: deputadoPresencasSchema,
  handler: async (input: z.infer<typeof deputadoPresencasSchema>) => {
    try {
      const presencas = await camaraClient.getPresencasDeputado(input);
      return {
        success: true,
        data: presencas,
        count: presencas.length,
        deputadoId: input.id,
        ano: input.ano || new Date().getFullYear(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
};

/**
 * Tool: camara.proposicoes.buscar
 * Busca proposições com filtros
 */
export const proposicoesBuscarTool = {
  name: 'camara.proposicoes.buscar',
  description: 'Busca proposições legislativas por termo, autor, ano ou tipo',
  inputSchema: proposicoesBuscarSchema,
  handler: async (input: z.infer<typeof proposicoesBuscarSchema>) => {
    try {
      const proposicoes = await camaraClient.buscarProposicoes(input);
      return {
        success: true,
        data: proposicoes,
        count: proposicoes.length,
        filters: input,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
};

// Exporta todas as tools
export const camaraTools = [
  deputadoLookupTool,
  deputadoVotacoesTool,
  deputadoPresencasTool,
  proposicoesBuscarTool,
];

// Exporta tipos para uso externo
export type DeputadoLookupInput = z.infer<typeof deputadoLookupSchema>;
export type DeputadoVotacoesInput = z.infer<typeof deputadoVotacoesSchema>;
export type DeputadoPresencasInput = z.infer<typeof deputadoPresencasSchema>;
export type ProposicoesBuscarInput = z.infer<typeof proposicoesBuscarSchema>;

