/**
 * Webhook para receber mensagens do WhatsApp Evolution API
 * Processa mensagens através do workflow NLU e responde via MCP
 */

import { conversationTable, messageTable, queryLogTable } from '../../../schema';
import { extractIntent, routeIntent, executeTool } from '../../../ai/router';
import { formatDeputados, formatVotacoes, formatPresencas, formatProposicoes, formatError, formatUnknownIntent, formatHelp } from '../../../formatters/whats';

// Tipos para o webhook do Evolution API
interface EvolutionWebhook {
  event: string;
  instance: {
    instanceName: string;
  };
  data: {
    key: {
      remoteJid: string;
      fromMe: boolean;
      id: string;
    };
    message: {
      conversation?: string;
      extendedTextMessage?: {
        text: string;
      };
    };
    messageTimestamp: number;
    pushName: string;
  };
}

interface EvolutionResponse {
  number: string;
  text: string;
}

/**
 * Processa mensagem recebida do WhatsApp
 */
export async function processWhatsAppMessage(webhook: EvolutionWebhook): Promise<EvolutionResponse> {
  const startTime = Date.now();
  const phone = webhook.data.key.remoteJid.replace('@s.whatsapp.net', '');
  const messageText = webhook.data.message.conversation || 
                     webhook.data.message.extendedTextMessage?.text || '';
  
  try {
    // Registra ou recupera conversa
    const conversation = await getOrCreateConversation(phone);
    
    // Registra mensagem recebida
    await registerMessage(conversation.id, 'inbound', messageText);
    
    // Processa comando especial
    if (messageText.toLowerCase() === 'ajuda' || messageText.toLowerCase() === 'help') {
      return {
        number: phone,
        text: formatHelp()
      };
    }
    
    // Extrai intent usando NLU
    const intentResult = await extractIntent(messageText);
    
    // Roteia para tool MCP apropriada
    const toolCall = routeIntent(intentResult.intent, intentResult.entities);
    
    if (!toolCall) {
      // Intent não reconhecido ou sem tool correspondente
      await registerQueryLog(conversation.id, intentResult.intent, intentResult.entities, 'none', Date.now() - startTime);
      
      return {
        number: phone,
        text: formatUnknownIntent(messageText)
      };
    }
    
    // Executa tool MCP
    const toolResult = await executeTool(toolCall);
    
    // Registra log da consulta
    await registerQueryLog(conversation.id, intentResult.intent, intentResult.entities, toolCall.tool, Date.now() - startTime);
    
    // Formata resposta baseada no tipo de tool
    let responseText = '';
    
    if (toolResult.success) {
      switch (toolCall.tool) {
        case 'camara.deputado.lookup':
          responseText = formatDeputados(toolResult.data);
          break;
          
        case 'camara.deputado.votacoes':
          responseText = formatVotacoes(toolResult.data, toolResult.deputadoId);
          break;
          
        case 'camara.deputado.presencas':
          responseText = formatPresencas(toolResult.data, toolResult.deputadoId);
          break;
          
        case 'camara.proposicoes.buscar':
          responseText = formatProposicoes(toolResult.data);
          break;
          
        default:
          responseText = `✅ Dados encontrados: ${toolResult.count} registros.\n\n` +
                        `💡 Use o comando "ajuda" para ver todas as opções disponíveis.`;
      }
    } else {
      responseText = formatError(toolResult.error, intentResult.intent);
    }
    
    // Registra resposta enviada
    await registerMessage(conversation.id, 'outbound', responseText);
    
    return {
      number: phone,
      text: responseText
    };
    
  } catch (error) {
    console.error('Erro ao processar mensagem WhatsApp:', error);
    
    const errorMessage = formatError(
      error instanceof Error ? error.message : 'Erro interno do servidor',
      'unknown'
    );
    
    // Registra erro
    if (webhook.data.key.remoteJid) {
      const conversation = await getOrCreateConversation(phone);
      await registerMessage(conversation.id, 'outbound', errorMessage);
    }
    
    return {
      number: phone,
      text: errorMessage
    };
  }
}

/**
 * Obtém ou cria uma nova conversa
 */
async function getOrCreateConversation(phone: string) {
  // TODO: Implementar busca real no banco
  // Por enquanto, retorna objeto mockado
  return {
    id: 1,
    wa_phone: phone,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

/**
 * Registra uma mensagem no banco
 */
async function registerMessage(conversationId: number, direction: 'inbound' | 'outbound', text: string) {
  // TODO: Implementar inserção real no banco
  console.log(`Mensagem ${direction}:`, { conversationId, text });
}

/**
 * Registra log de consulta no banco
 */
async function registerQueryLog(conversationId: number, intent: string, entities: Record<string, any>, tool: string, durationMs: number) {
  // TODO: Implementar inserção real no banco
  console.log(`Query log:`, { conversationId, intent, entities, tool, durationMs });
}

/**
 * Envia mensagem via Evolution API
 */
export async function sendWhatsAppMessage(phone: string, text: string): Promise<boolean> {
  try {
    const evolutionUrl = process.env.EVOLUTION_API_URL;
    const evolutionToken = process.env.EVOLUTION_API_TOKEN;
    
    if (!evolutionUrl || !evolutionToken) {
      throw new Error('Configuração do Evolution API não encontrada');
    }
    
    const response = await fetch(`${evolutionUrl}/message/sendText/instance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${evolutionToken}`
      },
      body: JSON.stringify({
        number: phone,
        text: text
      })
    });
    
    if (!response.ok) {
      throw new Error(`Erro ao enviar mensagem: ${response.status}`);
    }
    
    return true;
  } catch (error) {
    console.error('Erro ao enviar mensagem WhatsApp:', error);
    return false;
  }
}

