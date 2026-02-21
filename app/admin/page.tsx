'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, Briefcase, Star, Clock, TrendingUp, AlertTriangle,
  ClipboardList, CheckCircle2, XCircle, Timer, BarChart3,
  Building, UserCheck, Loader2, FileText
} from 'lucide-react';

interface Indicadores {
  totais: {
    total: number;
    emAndamento: number;
    concluidas: number;
    canceladas: number;
    ultimos30Dias: number;
    taxaConclusao: number;
  };
  porStatus: Record<string, number>;
  tempoMedioConclusao: number;
  tempoMedioPorStatus: Record<string, number>;
  producaoPorUsuario: Array<{ nome: string; acoes: number; solicitacoesCriadas: number }>;
  porUnidade: Record<string, number>;
  porTipoContrato: Record<string, number>;
  funcoesMaisSolicitadas: Array<[string, number]>;
}

interface RecrutamentoStats {
  totalVagas: number;
  vagasAbertas: number;
  totalCandidatos: number;
  candidatosAguardando: number;
  candidatosSelecionados: number;
  candidatosComNotaAlta: number;
}

const statusLabels: Record<string, string> = {
  SOLICITADA: 'Solicitadas',
  AUTORIZADA: 'Autorizadas',
  EM_TRATATIVA: 'Em Tratativa',
  APROVADA: 'Aprovadas',
  ENVIADA_DP: 'Enviadas ao DP',
  ENVIADO_SESMT: 'Enviado SESMT',
  CANCELADA: 'Canceladas'
};

const statusColors: Record<string, string> = {
  SOLICITADA: 'bg-yellow-100 text-yellow-800',
  AUTORIZADA: 'bg-blue-100 text-blue-800',
  EM_TRATATIVA: 'bg-purple-100 text-purple-800',
  APROVADA: 'bg-green-100 text-green-800',
  ENVIADA_DP: 'bg-cyan-100 text-cyan-800',
  ENVIADO_SESMT: 'bg-emerald-100 text-emerald-800',
  CANCELADA: 'bg-red-100 text-red-800'
};

export default function AdminDashboard() {
  const [indicadores, setIndicadores] = useState<Indicadores | null>(null);
  const [recrutamento, setRecrutamento] = useState<RecrutamentoStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Buscar indicadores do CRM
        const indResponse = await fetch('/api/indicadores');
        if (indResponse.ok) {
          const data = await indResponse.json();
          setIndicadores(data);
        }

        // Buscar stats de recrutamento
        const vagasRes = await fetch('/api/vagas');
        const candidatosRes = await fetch('/api/candidatos');
        
        if (vagasRes.ok && candidatosRes.ok) {
          const vagas = await vagasRes.json();
          const candidatos = await candidatosRes.json();
          
          setRecrutamento({
            totalVagas: vagas.length,
            vagasAbertas: vagas.filter((v: any) => v.status === 'ABERTA').length,
            totalCandidatos: candidatos.length,
            candidatosAguardando: candidatos.filter((c: any) => c.status === 'AGUARDANDO').length,
            candidatosSelecionados: candidatos.filter((c: any) => c.status === 'SELECIONADO_PARA_ENTREVISTA').length,
            candidatosComNotaAlta: candidatos.filter((c: any) => c.nota >= 4).length
          });
        }
      } catch (error) {
        console.error('Erro ao buscar dados:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-casa-blue" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Dashboard Administrativo
        </h1>
        <p className="text-gray-600">
          Visão geral do sistema de recrutamento e CRM
        </p>
      </div>

      <Tabs defaultValue="crm" className="space-y-6">
        <TabsList>
          <TabsTrigger value="crm" className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4" />
            Indicadores CRM
          </TabsTrigger>
          <TabsTrigger value="recrutamento" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Recrutamento
          </TabsTrigger>
        </TabsList>

        {/* Tab CRM */}
        <TabsContent value="crm" className="space-y-6">
          {indicadores ? (
            <>
              {/* Cards principais */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-100">Total Solicitações</p>
                        <p className="text-3xl font-bold">{indicadores.totais.total}</p>
                      </div>
                      <ClipboardList className="h-10 w-10 text-blue-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-amber-100">Em Andamento</p>
                        <p className="text-3xl font-bold">{indicadores.totais.emAndamento}</p>
                      </div>
                      <Timer className="h-10 w-10 text-amber-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-emerald-100">Concluídas</p>
                        <p className="text-3xl font-bold">{indicadores.totais.concluidas}</p>
                      </div>
                      <CheckCircle2 className="h-10 w-10 text-emerald-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-red-100">Canceladas</p>
                        <p className="text-3xl font-bold">{indicadores.totais.canceladas}</p>
                      </div>
                      <XCircle className="h-10 w-10 text-red-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-purple-100">Últimos 30 dias</p>
                        <p className="text-3xl font-bold">{indicadores.totais.ultimos30Dias}</p>
                      </div>
                      <BarChart3 className="h-10 w-10 text-purple-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-cyan-500 to-cyan-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-cyan-100">Tempo Médio</p>
                        <p className="text-3xl font-bold">{indicadores.tempoMedioConclusao}<span className="text-lg">d</span></p>
                      </div>
                      <Clock className="h-10 w-10 text-cyan-200" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Status e Tempo por Status */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Por Status */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-casa-blue" />
                      Solicitações por Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(indicadores.porStatus).map(([status, count]) => (
                        <div key={status} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge className={statusColors[status] || 'bg-gray-100'}>
                              {statusLabels[status] || status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-32 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-casa-blue h-2 rounded-full transition-all"
                                style={{ width: `${indicadores.totais.total > 0 ? (count / indicadores.totais.total) * 100 : 0}%` }}
                              />
                            </div>
                            <span className="font-semibold w-8 text-right">{count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Tempo Médio por Status */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Timer className="h-5 w-5 text-casa-blue" />
                      Tempo Médio em Cada Status (dias)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(indicadores.tempoMedioPorStatus).map(([status, dias]) => (
                        <div key={status} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                          <span className="text-sm font-medium">{statusLabels[status] || status}</span>
                          <Badge variant="outline" className="font-mono">
                            {dias} dias
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Produção por Usuário e Por Unidade */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Produção por Usuário */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <UserCheck className="h-5 w-5 text-casa-blue" />
                      Produção por Usuário
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {indicadores.producaoPorUsuario.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">Nenhum dado disponível</p>
                    ) : (
                      <div className="space-y-3">
                        {indicadores.producaoPorUsuario.slice(0, 10).map((user, idx) => (
                          <div key={user.nome} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <span className="flex items-center justify-center w-6 h-6 bg-casa-blue text-white text-xs rounded-full font-bold">
                                {idx + 1}
                              </span>
                              <span className="font-medium text-sm">{user.nome}</span>
                            </div>
                            <div className="flex gap-4 text-sm">
                              <span className="text-gray-600">
                                <span className="font-semibold text-green-600">{user.solicitacoesCriadas}</span> criadas
                              </span>
                              <span className="text-gray-600">
                                <span className="font-semibold text-blue-600">{user.acoes}</span> ações
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Por Unidade */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Building className="h-5 w-5 text-casa-blue" />
                      Solicitações por Unidade
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {Object.keys(indicadores.porUnidade).length === 0 ? (
                      <p className="text-gray-500 text-center py-4">Nenhum dado disponível</p>
                    ) : (
                      <div className="space-y-3">
                        {Object.entries(indicadores.porUnidade)
                          .sort((a, b) => b[1] - a[1])
                          .map(([unidade, count]) => (
                          <div key={unidade} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                            <span className="font-medium">{unidade}</span>
                            <Badge className="bg-casa-blue text-white">{count}</Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Funções mais solicitadas e Tipo de Contrato */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="h-5 w-5 text-casa-blue" />
                      Funções Mais Solicitadas
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {indicadores.funcoesMaisSolicitadas.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">Nenhum dado disponível</p>
                    ) : (
                      <div className="space-y-2">
                        {indicadores.funcoesMaisSolicitadas.map(([funcao, count], idx) => (
                          <div key={funcao} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">#{idx + 1}</span>
                              <span className="font-medium text-sm">{funcao}</span>
                            </div>
                            <Badge variant="outline">{count}</Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-casa-blue" />
                      Por Tipo de Contrato
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {Object.keys(indicadores.porTipoContrato).length === 0 ? (
                      <p className="text-gray-500 text-center py-4">Nenhum dado disponível</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-4">
                        {Object.entries(indicadores.porTipoContrato).map(([tipo, count]) => (
                          <div key={tipo} className="p-4 bg-gray-50 rounded-lg text-center">
                            <p className="text-3xl font-bold text-casa-blue">{count}</p>
                            <p className="text-sm text-gray-600">{tipo}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            <Card className="p-8 text-center">
              <p className="text-gray-500">Nenhum dado de CRM disponível</p>
            </Card>
          )}
        </TabsContent>

        {/* Tab Recrutamento */}
        <TabsContent value="recrutamento" className="space-y-6">
          {recrutamento ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-blue-100">Total de Vagas</p>
                        <p className="text-3xl font-bold">{recrutamento.totalVagas}</p>
                        <p className="text-xs text-blue-200">{recrutamento.vagasAbertas} abertas</p>
                      </div>
                      <Briefcase className="h-10 w-10 text-blue-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-green-100">Candidatos</p>
                        <p className="text-3xl font-bold">{recrutamento.totalCandidatos}</p>
                        <p className="text-xs text-green-200">Total recebidos</p>
                      </div>
                      <Users className="h-10 w-10 text-green-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-yellow-100">Aguardando</p>
                        <p className="text-3xl font-bold">{recrutamento.candidatosAguardando}</p>
                        <p className="text-xs text-yellow-200">Pendentes</p>
                      </div>
                      <Clock className="h-10 w-10 text-yellow-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-purple-100">Selecionados</p>
                        <p className="text-3xl font-bold">{recrutamento.candidatosSelecionados}</p>
                        <p className="text-xs text-purple-200">Para entrevista</p>
                      </div>
                      <Star className="h-10 w-10 text-purple-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-emerald-100">Nota Alta (≥4)</p>
                        <p className="text-3xl font-bold">{recrutamento.candidatosComNotaAlta}</p>
                        <p className="text-xs text-emerald-200">Destacados</p>
                      </div>
                      <TrendingUp className="h-10 w-10 text-emerald-200" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-red-100">Taxa Aprovação</p>
                        <p className="text-3xl font-bold">
                          {recrutamento.totalCandidatos > 0 
                            ? Math.round((recrutamento.candidatosSelecionados / recrutamento.totalCandidatos) * 100) 
                            : 0}%
                        </p>
                        <p className="text-xs text-red-200">Aprovados</p>
                      </div>
                      <AlertTriangle className="h-10 w-10 text-red-200" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sistema IA */}
              <Card className="bg-white shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900 flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2 text-casa-blue" />
                    Sistema IA
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium text-green-800">Análise Automática</p>
                        <p className="text-sm text-green-600">Sistema funcionando</p>
                      </div>
                      <Badge className="bg-green-100 text-green-700">Ativo</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-medium text-blue-800">Extração de PDF</p>
                        <p className="text-sm text-blue-600">Processamento de currículos</p>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700">Ativo</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <div>
                        <p className="font-medium text-purple-800">Geração de Perguntas</p>
                        <p className="text-sm text-purple-600">Perguntas personalizadas</p>
                      </div>
                      <Badge className="bg-purple-100 text-purple-700">Ativo</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="p-8 text-center">
              <p className="text-gray-500">Nenhum dado de recrutamento disponível</p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
