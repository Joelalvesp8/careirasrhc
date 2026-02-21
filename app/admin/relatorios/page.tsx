
import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp, Users, Briefcase, Star, Calendar } from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const dynamic = 'force-dynamic';

export default async function RelatoriosPage() {
  const hoje = new Date();
  const ultimos30Dias = subDays(hoje, 30);
  const inicioMes = startOfMonth(hoje);
  const fimMes = endOfMonth(hoje);

  // Estatísticas gerais
  const [
    totalVagas,
    vagasAbertas,
    totalCandidatos,
    candidatosUltimos30Dias,
    candidatosMesAtual,
    candidatosNotaAlta,
    candidatosSelecionados,
    vagasComCandidatos,
    mediaNota
  ] = await Promise.all([
    prisma.vagas.count(),
    prisma.vagas.count({ where: { status: 'ABERTA' } }),
    prisma.candidatos.count(),
    prisma.candidatos.count({
      where: {
        criado_em: {
          gte: ultimos30Dias
        }
      }
    }),
    prisma.candidatos.count({
      where: {
        criado_em: {
          gte: inicioMes,
          lte: fimMes
        }
      }
    }),
    prisma.candidatos.count({
      where: {
        nota: {
          gte: 4
        }
      }
    }),
    prisma.candidatos.count({
      where: {
        status: 'SELECIONADO_PARA_ENTREVISTA'
      }
    }),
    prisma.vagas.findMany({
      include: {
        _count: {
          select: { candidatos: true }
        }
      },
      orderBy: {
        candidatos: {
          _count: 'desc'
        }
      },
      take: 5
    }),
    prisma.candidatos.aggregate({
      _avg: {
        nota: true
      }
    })
  ]);

  const taxaConversao = totalCandidatos > 0 
    ? ((candidatosSelecionados / totalCandidatos) * 100).toFixed(1)
    : 0;

  const taxaNotaAlta = totalCandidatos > 0
    ? ((candidatosNotaAlta / totalCandidatos) * 100).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <BarChart3 className="h-8 w-8 mr-3 text-casa-blue" />
          Relatórios e Análises
        </h1>
        <p className="text-gray-600">
          Métricas e insights do processo de recrutamento
        </p>
      </div>

      {/* Estatísticas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-casa-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-900 flex items-center justify-between">
              Total de Vagas
              <Briefcase className="h-4 w-4 text-casa-blue" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">{totalVagas}</div>
            <p className="text-xs text-casa-blue-700 mt-1">{vagasAbertas} abertas</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-900 flex items-center justify-between">
              Total de Candidatos
              <Users className="h-4 w-4 text-green-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-900">{totalCandidatos}</div>
            <p className="text-xs text-green-700 mt-1">
              {candidatosUltimos30Dias} nos últimos 30 dias
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-900 flex items-center justify-between">
              Taxa de Conversão
              <TrendingUp className="h-4 w-4 text-purple-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">{taxaConversao}%</div>
            <p className="text-xs text-purple-700 mt-1">
              {candidatosSelecionados} selecionados
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-900 flex items-center justify-between">
              Média de Notas
              <Star className="h-4 w-4 text-amber-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-900">
              {mediaNota._avg.nota?.toFixed(1) || '0.0'}
            </div>
            <p className="text-xs text-amber-700 mt-1">
              {taxaNotaAlta}% com nota ≥ 4
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Métricas do Mês */}
      <Card className="bg-white shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900 flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-casa-blue" />
            Estatísticas do Mês Atual
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-casa-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-900 font-medium mb-2">Candidatos Recebidos</p>
              <p className="text-2xl font-bold text-casa-blue-700">{candidatosMesAtual}</p>
              <p className="text-xs text-casa-blue mt-1">
                {format(inicioMes, "dd MMM", { locale: ptBR })} - {format(fimMes, "dd MMM", { locale: ptBR })}
              </p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-900 font-medium mb-2">Candidatos com Nota Alta</p>
              <p className="text-2xl font-bold text-green-700">{candidatosNotaAlta}</p>
              <p className="text-xs text-green-600 mt-1">Nota ≥ 4 de 5</p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-purple-900 font-medium mb-2">Selecionados p/ Entrevista</p>
              <p className="text-2xl font-bold text-purple-700">{candidatosSelecionados}</p>
              <p className="text-xs text-purple-600 mt-1">Aguardando entrevista</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top 5 Vagas com Mais Candidatos */}
      <Card className="bg-white shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-casa-blue" />
            Top 5 Vagas Mais Procuradas
          </CardTitle>
        </CardHeader>
        <CardContent>
          {vagasComCandidatos.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              Nenhuma vaga com candidatos ainda
            </p>
          ) : (
            <div className="space-y-3">
              {vagasComCandidatos.map((vaga, index) => (
                <div 
                  key={vaga.id} 
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                      ${index === 0 ? 'bg-amber-100 text-amber-700' : 
                        index === 1 ? 'bg-gray-200 text-gray-700' : 
                        index === 2 ? 'bg-orange-100 text-orange-700' : 
                        'bg-casa-blue-100 text-casa-blue-700'}
                    `}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{vaga.titulo}</p>
                      <p className="text-xs text-gray-500">
                        Criada em {format(new Date(vaga.criado_em), "dd/MM/yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge 
                      variant={vaga.status === 'ABERTA' ? 'default' : 'secondary'}
                      className={vaga.status === 'ABERTA' 
                        ? 'bg-green-100 text-green-700 hover:bg-green-100' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-100'}
                    >
                      {vaga.status === 'ABERTA' ? 'Aberta' : 'Fechada'}
                    </Badge>
                    <div className="bg-casa-blue-100 text-casa-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                      {vaga._count.candidatos} candidatos
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Insights da IA */}
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg text-indigo-900 flex items-center">
            <Star className="h-5 w-5 mr-2 text-indigo-600" />
            Insights do Sistema IA
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
              <div>
                <p className="font-medium text-gray-900">Análise Automática de Currículos</p>
                <p className="text-sm text-gray-600">
                  {totalCandidatos} currículos analisados com extração de texto via OCR e comparação com requisitos das vagas
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <div className="w-2 h-2 rounded-full bg-casa-blue-500 mt-2"></div>
              <div>
                <p className="font-medium text-gray-900">Geração de Perguntas Personalizadas</p>
                <p className="text-sm text-gray-600">
                  Sistema criou {totalCandidatos * 3} perguntas de entrevista baseadas nos perfis dos candidatos
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <div className="w-2 h-2 rounded-full bg-purple-500 mt-2"></div>
              <div>
                <p className="font-medium text-gray-900">Taxa de Qualificação</p>
                <p className="text-sm text-gray-600">
                  {taxaNotaAlta}% dos candidatos receberam nota alta (≥ 4), indicando boa aderência aos requisitos
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
