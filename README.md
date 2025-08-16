# Cuiatask - Mini-App da Câmara dos Deputados

Um mini-app inteligente que integra WhatsApp (Evolution API) com dados abertos da Câmara dos Deputados através de MCP tipado, workflow NLU e interface web moderna.

## 🏗️ Arquitetura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   WhatsApp      │    │   Workflow      │    │   MCP Câmara    │
│   Evolution     │───▶│   NLU + Router  │───▶│   Deputados     │
│   API           │    │                 │    │   Votações      │
└─────────────────┘    └─────────────────┘    │   Presenças     │
                                              │   Proposições   │
                                              └─────────────────┘
                                                       │
                                                       ▼
                                              ┌─────────────────┐
                                              │   Interface     │
                                              │   Web (React)   │
                                              └─────────────────┘
```

## ✨ Funcionalidades

- **WhatsApp Integration**: Recebe e responde mensagens via Evolution API
- **NLU Workflow**: Extrai intents e entidades das mensagens
- **MCP Tipado**: Tools para consulta aos dados da Câmara dos Deputados
- **Interface Web**: Views com lista, tabela, cards e gráficos
- **AI View**: Assistente agêntico baseado nos dados do MCP

## 🚀 Setup

### Pré-requisitos

- Node.js >= 22.0.0
- npm ou yarn
- Evolution API configurada
- Acesso à API da Câmara dos Deputados

### 1. Clone e Instalação

```bash
git clone <repository>
cd cuiatask
npm install
```

### 2. Configuração das Variáveis de Ambiente

Copie o arquivo de exemplo e configure:

```bash
cp env.example .env
```

Edite `.env` com suas configurações:

```env
# WhatsApp Evolution API
EVOLUTION_API_URL=https://sua-instancia.evolution-api.com
EVOLUTION_API_TOKEN=seu-token-aqui

# Public URL for webhooks
PUBLIC_BASE_URL=http://localhost:3000

# Database (SQLite for development)
DATABASE_URL=file:./dev.db
```

### 3. Configuração do Evolution API

1. Acesse sua instância do Evolution API
2. Configure o webhook para:
   - **URL**: `POST {PUBLIC_BASE_URL}/api/wa/inbound`
   - **Eventos**: `messages.upsert`
   - **Método**: `POST`

### 4. Banco de Dados

Gere as migrações:

```bash
npm run db:generate
```

### 5. Desenvolvimento

```bash
# Terminal 1: Frontend
cd view && npm run dev

# Terminal 2: Backend
cd server && npm run dev
```

## 📱 WhatsApp - Intents Suportados

### Comandos Disponíveis

- **`ajuda`** - Mostra todos os comandos disponíveis
- **`Quem é o deputado João Silva?`** - Busca deputado por nome
- **`Deputados de SP`** - Lista deputados por UF
- **`Votações do deputado 123`** - Histórico de votações
- **`Presença do deputado 456 em 2024`** - Controle de frequência
- **`Proposições sobre saúde`** - Busca por tema

### Exemplos de Uso

```
Usuário: "Quem é o deputado João Silva?"
Bot: 👤 João Silva
     🏛️ PART - SP
     📧 joao.silva@camara.leg.br
     📍 São Paulo, SP

Usuário: "Votações do deputado 123"
Bot: 🗳️ Votações do deputado 123:
     1. ✅ Projeto de Lei 123/2024
        📅 2024-01-15 às 14:30
        📝 Votação sobre projeto de lei relacionado à saúde
        Voto: Sim
```

## 🔧 MCP Tools

### camara.deputado.lookup
Busca deputados com filtros opcionais.

**Input:**
```json
{
  "nome": "João Silva",
  "uf": "SP",
  "partido": "PART",
  "id": 123
}
```

**Output:**
```json
{
  "success": true,
  "data": [...],
  "count": 1
}
```

### camara.deputado.votacoes
Obtém histórico de votações de um deputado.

**Input:**
```json
{
  "id": 123,
  "limit": 20
}
```

### camara.deputado.presencas
Obtém resumo de presenças em sessões.

**Input:**
```json
{
  "id": 123,
  "ano": 2024
}
```

### camara.proposicoes.buscar
Busca proposições legislativas.

**Input:**
```json
{
  "termo": "saúde",
  "autorId": 123,
  "ano": 2024,
  "tipo": "PL"
}
```

## 🌐 Interface Web

### Rotas Disponíveis

- **`/`** - Home: Busca + cards de deputados
- **`/deputados`** - Lista com filtros UF/Partido
- **`/deputado/[id]`** - Ficha com abas (Votações | Presenças | Proposições)
- **`/votacoes`** - Explorer de votações
- **`/chat`** - AI View agêntica

### Estados da UI

- **Loading**: Indicadores de carregamento
- **Empty**: Mensagens quando não há dados
- **Error**: Tratamento de erros com mensagens claras

## 📊 Banco de Dados

### Tabelas

```sql
-- Conversas do WhatsApp
conversation(id, wa_phone, created_at, updated_at)

-- Mensagens individuais
message(id, conversation_id, direction, text, json, created_at)

-- Log de consultas ao MCP
query_log(id, conversation_id, intent, entities_json, tool, duration_ms, created_at)

-- Cache de dados de deputados
deputy_cache(id, deputy_id, json, updated_at)
```

## 🧪 Testes

### Testando MCP Tools

```bash
# Teste de busca de deputados
curl -X POST http://localhost:3000/api/mcp/camara/deputado/lookup \
  -H "Content-Type: application/json" \
  -d '{"nome": "João Silva"}'

# Teste de votações
curl -X POST http://localhost:3000/api/mcp/camara/deputado/votacoes \
  -H "Content-Type: application/json" \
  -d '{"id": 123, "limit": 10}'
```

### Testando Webhook WhatsApp

```bash
# Simula mensagem recebida
curl -X POST http://localhost:3000/api/wa/inbound \
  -H "Content-Type: application/json" \
  -d '{
    "event": "messages.upsert",
    "data": {
      "key": {"remoteJid": "5511999999999@s.whatsapp.net"},
      "message": {"conversation": "Quem é o deputado João Silva?"}
    }
  }'
```

## 📁 Estrutura do Projeto

```
cuiatask/
├── server/
│   ├── mcp/camara/           # MCP da Câmara dos Deputados
│   │   ├── schemas.ts        # Interfaces TypeScript
│   │   ├── client.ts         # Cliente REST
│   │   ├── tools.ts          # Tools MCP
│   │   └── index.ts          # Exportações
│   ├── ai/
│   │   └── router.ts         # Workflow NLU
│   ├── formatters/
│   │   └── whats.ts          # Formatação WhatsApp
│   ├── routes/api/
│   │   ├── wa/inbound.ts     # Webhook WhatsApp
│   │   ├── health.ts         # Health check
│   │   └── cache/refresh.ts  # Cache management
│   └── schema.ts             # Schema do banco
├── view/
│   └── src/routes/
│       ├── page.tsx          # Home page
│       └── chat/page.tsx     # AI View
├── env.example               # Variáveis de ambiente
└── README.md                 # Este arquivo
```

## 🚀 Deploy

### Desenvolvimento

```bash
npm run dev
```

### Produção

```bash
npm run build
npm run deploy
```

## 🔍 Troubleshooting

### Problemas Comuns

1. **Evolution API não conecta**
   - Verifique `EVOLUTION_API_URL` e `EVOLUTION_API_TOKEN`
   - Confirme se a instância está ativa

2. **Banco não inicializa**
   - Execute `npm run db:generate`
   - Verifique permissões de escrita no diretório

3. **MCP não responde**
   - Verifique logs do servidor
   - Confirme conectividade com API da Câmara

### Logs

Os logs são exibidos no console do servidor. Para debug:

```bash
cd server
DEBUG=* npm run dev
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para detalhes.

## 📞 Suporte

- **Issues**: [GitHub Issues](https://github.com/seu-usuario/cuiatask/issues)
- **Documentação**: [Wiki do Projeto](https://github.com/seu-usuario/cuiatask/wiki)
- **Email**: suporte@cuiatask.com

---

**Cuiatask** - Transformando dados da Câmara em insights acionáveis via WhatsApp e web. 🏛️📱✨
