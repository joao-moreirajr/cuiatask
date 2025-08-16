/**
 * Rota de health check
 * Retorna status do servidor e dependências
 */

export async function healthCheck() {
  try {
    // TODO: Verificar conectividade com banco de dados
    // TODO: Verificar conectividade com Evolution API
    
    return {
      ok: true,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0'
    };
  } catch (error) {
    return {
      ok: false,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    };
  }
}

