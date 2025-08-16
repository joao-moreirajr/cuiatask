/**
 * Roteador de intents para o workflow NLU
 * Usa function-calling para extrair intents e entidades das mensagens
 */

import { camaraTools } from '../mcp/camara';

// Tipos para os intents suportados
export type IntentType = 
  | 'deputado_lookup'
  | 'votacoes_deputado'
  | 'presencas_deputado'
  | 'buscar_proposicoes'
  | 'unknown';

export interface IntentResult {
  intent: IntentType;
  entities: Record<string, any>;
  confidence: number;
}

export interface ToolCall {
  tool: string;
  input: Record<string, any>;
}

/**
 * Extrai intent e entidades usando function-calling
 */
export async function extractIntent(message: string): Promise<IntentResult> {
  try {
    // TODO: Implementar chamada real para /api/ai/generate
    // Por enquanto, usa lógica simples de pattern matching
    
    const lowerMessage = message.toLowerCase();
    
    // Padrões para detectar intents
    if (lowerMessage.includes('deputado') || lowerMessage.includes('deputada')) {
      if (lowerMessage.includes('votação') || lowerMessage.includes('votar') || lowerMessage.includes('voto')) {
        return {
          intent: 'votacoes_deputado',
          entities: extractDeputadoEntities(message),
          confidence: 0.8
        };
      }
      
      if (lowerMessage.includes('presença') || lowerMessage.includes('frequência') || lowerMessage.includes('sessão')) {
        return {
          intent: 'presencas_deputado',
          entities: extractDeputadoEntities(message),
          confidence: 0.8
        };
      }
      
      return {
        intent: 'deputado_lookup',
        entities: extractDeputadoEntities(message),
        confidence: 0.9
      };
    }
    
    if (lowerMessage.includes('proposição') || lowerMessage.includes('projeto') || lowerMessage.includes('lei')) {
      return {
        intent: 'buscar_proposicoes',
        entities: extractProposicaoEntities(message),
        confidence: 0.8
      };
    }
    
    return {
      intent: 'unknown',
      entities: {},
      confidence: 0.0
    };
    
  } catch (error) {
    console.error('Erro ao extrair intent:', error);
    return {
      intent: 'unknown',
      entities: {},
      confidence: 0.0
    };
  }
}

/**
 * Extrai entidades relacionadas a deputados
 */
function extractDeputadoEntities(message: string): Record<string, any> {
  const entities: Record<string, any> = {};
  
  // Extrai nome (entre aspas ou após "deputado")
  const nomeMatch = message.match(/deputado\s+([^,\s]+)/i) || message.match(/"([^"]+)"/);
  if (nomeMatch) {
    entities.nome = nomeMatch[1];
  }
  
  // Extrai UF (2 letras maiúsculas)
  const ufMatch = message.match(/\b([A-Z]{2})\b/);
  if (ufMatch) {
    entities.uf = ufMatch[1];
  }
  
  // Extrai partido
  const partidoMatch = message.match(/partido\s+([^,\s]+)/i);
  if (partidoMatch) {
    entities.partido = partidoMatch[1];
  }
  
  // Extrai ID numérico
  const idMatch = message.match(/\b(\d{1,4})\b/);
  if (idMatch) {
    entities.id = parseInt(idMatch[1]);
  }
  
  return entities;
}

/**
 * Extrai entidades relacionadas a proposições
 */
function extractProposicaoEntities(message: string): Record<string, any> {
  const entities: Record<string, any> = {};
  
  // Extrai termo de busca
  const termoMatch = message.match(/sobre\s+([^,\s]+)/i) || message.match(/relacionado\s+a\s+([^,\s]+)/i);
  if (termoMatch) {
    entities.termo = termoMatch[1];
  }
  
  // Extrai ano
  const anoMatch = message.match(/\b(20\d{2})\b/);
  if (anoMatch) {
    entities.ano = parseInt(anoMatch[1]);
  }
  
  // Extrai tipo
  const tipoMatch = message.match(/(PL|PEC|PLP|MPV)\s+(\d+)/i);
  if (tipoMatch) {
    entities.tipo = tipoMatch[1];
  }
  
  return entities;
}

/**
 * Roteia o intent para a tool MCP apropriada
 */
export function routeIntent(intent: IntentType, entities: Record<string, any>): ToolCall | null {
  switch (intent) {
    case 'deputado_lookup':
      return {
        tool: 'camara.deputado.lookup',
        input: entities
      };
      
    case 'votacoes_deputado':
      if (entities.id) {
        return {
          tool: 'camara.deputado.votacoes',
          input: { id: entities.id, limit: 20 }
        };
      }
      break;
      
    case 'presencas_deputado':
      if (entities.id) {
        return {
          tool: 'camara.deputado.presencas',
          input: { id: entities.id, ano: entities.ano }
        };
      }
      break;
      
    case 'buscar_proposicoes':
      return {
        tool: 'camara.proposicoes.buscar',
        input: entities
      };
      
    default:
      return null;
  }
  
  return null;
}

/**
 * Executa a tool MCP e retorna o resultado
 */
export async function executeTool(toolCall: ToolCall): Promise<any> {
  const tool = camaraTools.find(t => t.name === toolCall.tool);
  
  if (!tool) {
    throw new Error(`Tool não encontrada: ${toolCall.tool}`);
  }
  
  // Valida input usando o schema da tool
  const validatedInput = tool.inputSchema.parse(toolCall.input);
  
  // Executa a tool
  return await tool.handler(validatedInput);
}

