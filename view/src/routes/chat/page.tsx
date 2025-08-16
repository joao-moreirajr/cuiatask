import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../../components/ui/button';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  metadata?: {
    intent?: string;
    tool?: string;
    insights?: string[];
  };
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Olá! Sou o assistente da Câmara dos Deputados. Posso ajudar você a encontrar informações sobre deputados, votações, presenças e proposições legislativas. Como posso ajudar?',
      timestamp: new Date(),
      metadata: {
        intent: 'greeting',
        tool: 'none'
      }
    }
  ]);
  
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // TODO: Implementar chamada real para AI_GENERATE
      // Por enquanto, simula resposta baseada em pattern matching
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const aiResponse = await generateAIResponse(inputValue);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse.content,
        timestamp: new Date(),
        metadata: {
          intent: aiResponse.intent,
          tool: aiResponse.tool,
          insights: aiResponse.insights
        }
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // Mostra insights se solicitado
      if (aiResponse.insights && aiResponse.insights.length > 0) {
        setShowInsights(true);
      }
      
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: 'Desculpe, ocorreu um erro ao processar sua solicitação. Tente novamente.',
        timestamp: new Date(),
        metadata: {
          intent: 'error',
          tool: 'none'
        }
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIResponse = async (userInput: string): Promise<{
    content: string;
    intent: string;
    tool: string;
    insights?: string[];
  }> => {
    const lowerInput = userInput.toLowerCase();
    
    // Simula análise de intent
    if (lowerInput.includes('análise') || lowerInput.includes('insights') || lowerInput.includes('conclusões')) {
      return {
        content: 'Com base nos dados disponíveis, aqui estão 3 insights importantes:',
        intent: 'analysis_request',
        tool: 'camara.analysis',
        insights: [
          'O deputado demonstra alta frequência em votações relacionadas à área de saúde pública',
          'Há uma tendência de voto consistente com a linha partidária em 85% das proposições',
          'A presença em sessões plenárias está acima da média da casa legislativa'
        ]
      };
    }
    
    if (lowerInput.includes('deputado')) {
      if (lowerInput.includes('votação') || lowerInput.includes('votou')) {
        return {
          content: 'Analisando o histórico de votações do deputado... Os dados mostram que ele participou de 127 votações no último ano, com 89% de presença nas sessões de votação.',
          intent: 'deputado_votacoes',
          tool: 'camara.deputado.votacoes'
        };
      }
      
      if (lowerInput.includes('presença') || lowerInput.includes('frequência')) {
        return {
          content: 'Verificando a frequência do deputado... Em 2024, ele compareceu a 78% das sessões plenárias, totalizando 45 presenças em 58 sessões realizadas.',
          intent: 'deputado_presencas',
          tool: 'camara.deputado.presencas'
        };
      }
      
      return {
        content: 'Encontrei informações sobre o deputado. Ele é membro do partido PART, representa o estado de SP e tem 3 proposições em tramitação.',
        intent: 'deputado_lookup',
        tool: 'camara.deputado.lookup'
      };
    }
    
    if (lowerInput.includes('proposição') || lowerInput.includes('projeto')) {
      return {
        content: 'Buscando proposições... Encontrei 12 projetos de lei relacionados ao tema mencionado, sendo 8 de autoria de deputados federais e 4 de iniciativa popular.',
        intent: 'buscar_proposicoes',
        tool: 'camara.proposicoes.buscar'
      };
    }
    
    return {
      content: 'Entendo sua pergunta. Para fornecer informações precisas, preciso de mais contexto. Você pode reformular ou ser mais específico sobre o que gostaria de saber?',
      intent: 'clarification_needed',
      tool: 'none'
    };
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Bot className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">AI View</h1>
              <p className="text-sm text-gray-600">Assistente inteligente da Câmara dos Deputados</p>
            </div>
          </div>
        </div>
      </header>

      {/* Chat Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-lg shadow-sm border h-[600px] flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {message.type === 'ai' && (
                      <Bot className="w-4 h-4 mt-1 text-blue-600 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm">{message.content}</p>
                      
                      {/* Metadata */}
                      {message.metadata && (
                        <div className="mt-2 text-xs opacity-70">
                          {message.metadata.intent && (
                            <span className="inline-block bg-gray-200 rounded px-2 py-1 mr-2">
                              Intent: {message.metadata.intent}
                            </span>
                          )}
                          {message.metadata.tool && message.metadata.tool !== 'none' && (
                            <span className="inline-block bg-blue-200 rounded px-2 py-1">
                              Tool: {message.metadata.tool}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className={`text-xs mt-1 ${
                    message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {formatTimestamp(message.timestamp)}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span className="text-sm text-gray-600">Processando...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t p-4">
            <div className="flex space-x-2">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Digite sua pergunta sobre deputados, votações, presenças ou proposições..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={2}
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !inputValue.trim()}
                className="px-4 self-end"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
            
            {/* Tips */}
            <div className="mt-2 text-xs text-gray-500">
              💡 Dica: Peça "análise" ou "insights" para obter conclusões baseadas nos dados
            </div>
          </div>
        </div>

        {/* Insights Panel */}
        {showInsights && (
          <div className="mt-6 bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              <h3 className="text-lg font-semibold text-gray-900">Insights Gerados</h3>
            </div>
            
            <div className="space-y-3">
              {messages
                .filter(m => m.metadata?.insights)
                .flatMap(m => m.metadata?.insights || [])
                .map((insight, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-gray-700">{insight}</p>
                  </div>
                ))}
            </div>
            
            <div className="mt-4 pt-4 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowInsights(false)}
              >
                Fechar Insights
              </Button>
            </div>
          </div>
        )}

        {/* System Info */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Bot className="w-3 h-3 text-blue-600" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-blue-900 mb-1">
                Como funciona o AI View
              </h4>
              <p className="text-sm text-blue-800">
                Este assistente responde apenas com base nos dados das tools MCP da Câmara dos Deputados. 
                Quando você solicitar análise, ele gerará 3 insights acionáveis baseados nos dados disponíveis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

