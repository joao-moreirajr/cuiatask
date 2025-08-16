import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Search, Users, Vote, Calendar, FileText } from 'lucide-react';

interface Deputado {
  id: number;
  nome: string;
  siglaPartido: string;
  siglaUf: string;
  urlFoto: string;
  email?: string;
}

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Deputado[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // TODO: Implementar busca real via API
      // Simula busca com dados mockados
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockResults: Deputado[] = [
        {
          id: 123,
          nome: 'João Silva',
          siglaPartido: 'PART',
          siglaUf: 'SP',
          urlFoto: '/logo.png',
          email: 'joao.silva@camara.leg.br'
        },
        {
          id: 456,
          nome: 'Maria Santos',
          siglaPartido: 'PART2',
          siglaUf: 'RJ',
          urlFoto: '/logo.png',
          email: 'maria.santos@camara.leg.br'
        }
      ];
      
      setSearchResults(mockResults);
    } catch (err) {
      setError('Erro ao buscar deputados. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Cuiatask</h1>
              <p className="text-gray-600">Assistente da Câmara dos Deputados</p>
            </div>
            <div className="flex space-x-4">
              <Button variant="outline" size="sm">
                <Users className="w-4 h-4 mr-2" />
                Deputados
              </Button>
              <Button variant="outline" size="sm">
                <Vote className="w-4 h-4 mr-2" />
                Votações
              </Button>
              <Button variant="outline" size="sm">
                <FileText className="w-4 h-4 mr-2" />
                Proposições
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            🔍 Buscar Deputados
          </h2>
          
          <div className="flex space-x-4">
            <input
              type="text"
              placeholder="Nome, UF, partido ou ID do deputado..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <Button 
              onClick={handleSearch}
              disabled={isLoading || !searchTerm.trim()}
              className="px-6"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Buscar
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <div className="flex">
              <div className="text-red-400">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              📋 Resultados da Busca ({searchResults.length} deputados)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((deputado) => (
                <div key={deputado.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                    <img
                      src={deputado.urlFoto}
                      alt={deputado.nome}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{deputado.nome}</h4>
                      <p className="text-sm text-gray-600">
                        {deputado.siglaPartido} - {deputado.siglaUf}
                      </p>
                      {deputado.email && (
                        <p className="text-xs text-gray-500 truncate">{deputado.email}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-4 flex space-x-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Vote className="w-4 h-4 mr-1" />
                      Votações
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Calendar className="w-4 h-4 mr-1" />
                      Presenças
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && searchResults.length === 0 && searchTerm && (
          <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
            <div className="text-gray-400 mb-4">
              <Users className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum deputado encontrado
            </h3>
            <p className="text-gray-600">
              Tente ajustar os termos de busca ou verificar a ortografia.
            </p>
          </div>
        )}

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="text-blue-600 mb-4">
              <Users className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Buscar Deputados
            </h3>
            <p className="text-gray-600">
              Encontre deputados por nome, UF, partido ou ID. Acesse informações detalhadas sobre cada parlamentar.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="text-green-600 mb-4">
              <Vote className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Histórico de Votações
            </h3>
            <p className="text-gray-600">
              Consulte como cada deputado votou em diferentes proposições legislativas.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="text-purple-600 mb-4">
              <Calendar className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Controle de Presenças
            </h3>
            <p className="text-gray-600">
              Acompanhe a frequência dos deputados nas sessões da Câmara.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

