/**
 * Índice do MCP da Câmara dos Deputados
 * Exporta todas as funcionalidades para uso externo
 */

export * from './schemas';
export * from './client';
export * from './tools';

// Re-exporta o cliente principal
export { camaraClient } from './client';
export { camaraTools } from './tools';

