/**
 * Formatador para mensagens do WhatsApp
 * Converte dados do MCP em texto curto e legível para o usuário
 */

import { Deputado, Votacao, PresencaResumo, Proposicao } from '../mcp/camara';

/**
 * Formata resultado de busca de deputados
 */
export function formatDeputados(deputados: Deputado[]): string {
  if (deputados.length === 0) {
    return "❌ Nenhum deputado encontrado com os critérios informados.";
  }

  if (deputados.length === 1) {
    const dep = deputados[0];
    return `👤 *${dep.nome}*\n` +
           `🏛️ ${dep.siglaPartido} - ${dep.siglaUf}\n` +
           `📧 ${dep.email || 'Email não informado'}\n` +
           `📍 ${dep.municipioNascimento || 'Local não informado'}, ${dep.ufNascimento || ''}`;
  }

  let response = `🔍 *${deputados.length} deputados encontrados:*\n\n`;
  
  deputados.slice(0, 5).forEach((dep, index) => {
    response += `${index + 1}. *${dep.nome}* (${dep.siglaPartido}-${dep.siglaUf})\n`;
  });
  
  if (deputados.length > 5) {
    response += `\n... e mais ${deputados.length - 5} deputados.\n`;
  }
  
  response += `\n💡 Use o ID do deputado para consultas específicas.`;
  
  return response;
}

/**
 * Formata resultado de votações de um deputado
 */
export function formatVotacoes(votacoes: Votacao[], deputadoId: number): string {
  if (votacoes.length === 0) {
    return `❌ Nenhuma votação encontrada para o deputado ${deputadoId}.`;
  }

  let response = `🗳️ *Votações do deputado ${deputadoId}:*\n\n`;
  
  votacoes.slice(0, 10).forEach((votacao, index) => {
    const emoji = getVotoEmoji(votacao.voto);
    response += `${index + 1}. ${emoji} *${votacao.objVotacao}*\n`;
    response += `   📅 ${votacao.data} às ${votacao.hora}\n`;
    response += `   📝 ${votacao.resumo}\n`;
    response += `   Voto: ${votacao.voto}\n\n`;
  });
  
  if (votacoes.length > 10) {
    response += `... e mais ${votacoes.length - 10} votações.\n`;
  }
  
  return response;
}

/**
 * Formata resultado de presenças de um deputado
 */
export function formatPresencas(presencas: PresencaResumo[], deputadoId: number): string {
  if (presencas.length === 0) {
    return `❌ Nenhuma informação de presença encontrada para o deputado ${deputadoId}.`;
  }

  let response = `📊 *Presenças do deputado ${deputadoId}:*\n\n`;
  
  // Agrupa por ano
  const porAno = presencas.reduce((acc, presenca) => {
    if (!acc[presenca.ano]) {
      acc[presenca.ano] = [];
    }
    acc[presenca.ano].push(presenca);
    return acc;
  }, {} as Record<number, PresencaResumo[]>);
  
  Object.entries(porAno).forEach(([ano, presencasAno]) => {
    response += `📅 *${ano}*\n`;
    
    const totalSessoes = presencasAno.reduce((sum, p) => sum + p.totalSessoes, 0);
    const totalPresencas = presencasAno.reduce((sum, p) => sum + p.presencas, 0);
    const percentualGeral = Math.round((totalPresencas / totalSessoes) * 100);
    
    response += `   📈 Presença geral: ${percentualGeral}%\n`;
    response += `   ✅ ${totalPresencas}/${totalSessoes} sessões\n\n`;
  });
  
  return response;
}

/**
 * Formata resultado de busca de proposições
 */
export function formatProposicoes(proposicoes: Proposicao[]): string {
  if (proposicoes.length === 0) {
    return "❌ Nenhuma proposição encontrada com os critérios informados.";
  }

  let response = `📜 *${proposicoes.length} proposições encontradas:*\n\n`;
  
  proposicoes.slice(0, 5).forEach((prop, index) => {
    response += `${index + 1}. *${prop.tipo} ${prop.numero}/${prop.ano}*\n`;
    response += `   📝 ${prop.ementa.substring(0, 100)}${prop.ementa.length > 100 ? '...' : ''}\n`;
    response += `   👤 ${prop.autor.nome} (${prop.autor.siglaPartido}-${prop.autor.siglaUf})\n`;
    response += `   📅 ${formatDate(prop.dataApresentacao)}\n\n`;
  });
  
  if (proposicoes.length > 5) {
    response += `... e mais ${proposicoes.length - 5} proposições.\n`;
  }
  
  return response;
}

/**
 * Formata mensagem de erro genérica
 */
export function formatError(error: string, intent: string): string {
  return `❌ *Erro ao processar sua solicitação:*\n` +
         `${error}\n\n` +
         `💡 Intent detectado: ${intent}\n` +
         `🔧 Tente reformular sua pergunta ou entre em contato com o suporte.`;
}

/**
 * Formata mensagem de intent não reconhecido
 */
export function formatUnknownIntent(message: string): string {
  return `🤔 *Não entendi sua solicitação.*\n\n` +
         `📝 Você disse: "${message}"\n\n` +
         `💡 *Exemplos de perguntas que posso responder:*\n` +
         `• "Quem é o deputado João Silva?"\n` +
         `• "Mostre as votações do deputado 123"\n` +
         `• "Qual a frequência do deputado 456 em 2024?"\n` +
         `• "Busque proposições sobre saúde"\n` +
         `• "Projetos de lei do deputado 789 em 2023"`;
}

/**
 * Formata mensagem de ajuda
 */
export function formatHelp(): string {
  return `🤖 *Cuiatask - Assistente da Câmara dos Deputados*\n\n` +
         `*Comandos disponíveis:*\n\n` +
         `🔍 *Buscar deputados:*\n` +
         `• "Quem é o deputado [nome]?"\n` +
         `• "Deputados de [UF]"\n` +
         `• "Deputados do partido [partido]"\n\n` +
         `🗳️ *Consultar votações:*\n` +
         `• "Votações do deputado [ID]"\n` +
         `• "Como votou o deputado [ID]?"\n\n` +
         `📊 *Verificar presenças:*\n` +
         `• "Presença do deputado [ID]"\n` +
         `• "Frequência do deputado [ID] em [ano]"\n\n` +
         `📜 *Buscar proposições:*\n` +
         `• "Proposições sobre [tema]"\n` +
         `• "Projetos de [deputado] em [ano]"\n\n` +
         `💡 *Dica:* Use o ID do deputado para consultas específicas.`;
}

// Funções auxiliares
function getVotoEmoji(voto: string): string {
  switch (voto) {
    case 'Sim': return '✅';
    case 'Não': return '❌';
    case 'Abstenção': return '⏸️';
    case 'Obstrução': return '🚫';
    case 'P-OD': return '🤷';
    default: return '❓';
  }
}

function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  } catch {
    return dateString;
  }
}

