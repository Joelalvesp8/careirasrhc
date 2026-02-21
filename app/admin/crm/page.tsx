'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Plus, FileText, Clock, CheckCircle, Send, Building2, Users, Loader2, List, LayoutGrid, GripVertical } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const UNIDADES = ['HCE', 'HCP', 'HCPM', 'HCIG', 'HCRB', 'HCRL', 'HCSB', 'HCSC', 'HCOC'];

const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  SOLICITADA: { label: 'Solicitadas', color: 'bg-yellow-100 text-yellow-800', bgColor: 'bg-yellow-50 border-yellow-200', icon: <Clock className="h-4 w-4" /> },
  AUTORIZADA: { label: 'Autorizadas', color: 'bg-blue-100 text-blue-800', bgColor: 'bg-blue-50 border-blue-200', icon: <CheckCircle className="h-4 w-4" /> },
  EM_TRATATIVA: { label: 'Em Tratativa', color: 'bg-purple-100 text-purple-800', bgColor: 'bg-purple-50 border-purple-200', icon: <Users className="h-4 w-4" /> },
  APROVADA: { label: 'Aprovadas', color: 'bg-green-100 text-green-800', bgColor: 'bg-green-50 border-green-200', icon: <CheckCircle className="h-4 w-4" /> },
  ENVIADA_DP: { label: 'Enviada ao DP', color: 'bg-orange-100 text-orange-800', bgColor: 'bg-orange-50 border-orange-200', icon: <Send className="h-4 w-4" /> },
  ENVIADO_SESMT: { label: 'Enviado SESMT', color: 'bg-teal-100 text-teal-800', bgColor: 'bg-teal-50 border-teal-200', icon: <Building2 className="h-4 w-4" /> }
};

const STATUS_ORDER = ['SOLICITADA', 'AUTORIZADA', 'EM_TRATATIVA', 'APROVADA', 'ENVIADA_DP', 'ENVIADO_SESMT'];

interface Solicitacao {
  id: string;
  unidade_origem: string;
  unidade_atuacao: string;
  funcao: string;
  setor: string;
  gestao: string;
  pcd: boolean;
  tipo_contrato: string;
  motivo: string;
  regime_trabalho: string;
  status: string;
  criado_em: string;
}

interface ConfigItem {
  id: string;
  nome: string;
}

export default function CRMPage() {
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('formulario');
  const [viewMode, setViewMode] = useState<'lista' | 'kanban'>('lista');
  
  // Config data
  const [funcoes, setFuncoes] = useState<ConfigItem[]>([]);
  const [setores, setSetores] = useState<ConfigItem[]>([]);
  const [motivos, setMotivos] = useState<ConfigItem[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    unidade_origem: '',
    unidade_atuacao: '',
    funcao: '',
    setor: '',
    gestao: '',
    pcd: 'false',
    tipo_contrato: '',
    motivo: '',
    regime_trabalho: ''
  });

  useEffect(() => {
    fetchSolicitacoes();
    fetchConfigs();
  }, []);

  const fetchSolicitacoes = async () => {
    try {
      const response = await fetch('/api/solicitacoes');
      if (response.ok) {
        const data = await response.json();
        setSolicitacoes(data);
      }
    } catch (error) {
      console.error('Erro ao buscar solicitações:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchConfigs = async () => {
    try {
      const response = await fetch('/api/config');
      if (response.ok) {
        const data = await response.json();
        setFuncoes(data.funcoes || []);
        setSetores(data.setores || []);
        setMotivos(data.motivos || []);
      }
    } catch (error) {
      console.error('Erro ao buscar configurações:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch('/api/solicitacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        toast.success('Solicitação criada com sucesso!');
        setFormData({
          unidade_origem: '',
          unidade_atuacao: '',
          funcao: '',
          setor: '',
          gestao: '',
          pcd: 'false',
          tipo_contrato: '',
          motivo: '',
          regime_trabalho: ''
        });
        fetchSolicitacoes();
        setActiveTab('lista');
      } else {
        toast.error('Erro ao criar solicitação');
      }
    } catch (error) {
      toast.error('Erro ao criar solicitação');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const response = await fetch('/api/solicitacoes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      });

      if (response.ok) {
        toast.success('Status atualizado!');
        fetchSolicitacoes();
      } else {
        toast.error('Erro ao atualizar status');
      }
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
  };

  const getStatusCounts = () => {
    const counts: Record<string, number> = {};
    Object.keys(STATUS_CONFIG).forEach(status => {
      counts[status] = solicitacoes.filter(s => s.status === status).length;
    });
    return counts;
  };

  const getSolicitacoesByStatus = (status: string) => {
    return solicitacoes.filter(s => s.status === status);
  };

  const statusCounts = getStatusCounts();

  // Kanban Card Component
  const KanbanCard = ({ solicitacao }: { solicitacao: Solicitacao }) => (
    <div className="bg-white rounded-lg shadow-sm border p-3 mb-2 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-1">
          <GripVertical className="h-4 w-4 text-gray-400" />
          <span className="font-medium text-sm">{solicitacao.funcao}</span>
        </div>
        <Badge variant="outline" className="text-xs">{solicitacao.tipo_contrato}</Badge>
      </div>
      <div className="space-y-1 text-xs text-gray-600">
        <p><span className="font-medium">Setor:</span> {solicitacao.setor}</p>
        <p><span className="font-medium">Gestão:</span> {solicitacao.gestao}</p>
        <p><span className="font-medium">Unidade:</span> {solicitacao.unidade_atuacao}</p>
      </div>
      <div className="mt-2 pt-2 border-t flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {format(new Date(solicitacao.criado_em), "dd/MM", { locale: ptBR })}
        </span>
        {solicitacao.pcd && <Badge variant="secondary" className="text-xs">PCD</Badge>}
      </div>
      <div className="mt-2">
        <Select
          value={solicitacao.status}
          onValueChange={(value) => handleStatusChange(solicitacao.id, value)}
        >
          <SelectTrigger className="h-7 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_ORDER.map((status) => (
              <SelectItem key={status} value={status} className="text-xs">
                {STATUS_CONFIG[status]?.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  // Kanban View
  const KanbanView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 overflow-x-auto">
      {STATUS_ORDER.map((status) => (
        <div key={status} className={`rounded-lg border-2 ${STATUS_CONFIG[status]?.bgColor} min-h-[400px]`}>
          <div className="p-3 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`p-1.5 rounded ${STATUS_CONFIG[status]?.color}`}>
                  {STATUS_CONFIG[status]?.icon}
                </span>
                <span className="font-medium text-sm">{STATUS_CONFIG[status]?.label}</span>
              </div>
              <Badge variant="secondary" className="text-xs">
                {statusCounts[status] || 0}
              </Badge>
            </div>
          </div>
          <div className="p-2 space-y-2">
            {getSolicitacoesByStatus(status).map((solicitacao) => (
              <KanbanCard key={solicitacao.id} solicitacao={solicitacao} />
            ))}
            {getSolicitacoesByStatus(status).length === 0 && (
              <p className="text-xs text-gray-500 text-center py-4">Nenhuma solicitação</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  // List View
  const ListView = () => (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b text-left">
            <th className="pb-3 font-semibold text-gray-700">Função</th>
            <th className="pb-3 font-semibold text-gray-700">Setor</th>
            <th className="pb-3 font-semibold text-gray-700">Unidade</th>
            <th className="pb-3 font-semibold text-gray-700">Tipo</th>
            <th className="pb-3 font-semibold text-gray-700">Data</th>
            <th className="pb-3 font-semibold text-gray-700">Status</th>
            <th className="pb-3 font-semibold text-gray-700">Ações</th>
          </tr>
        </thead>
        <tbody>
          {solicitacoes.map((solicitacao) => (
            <tr key={solicitacao.id} className="border-b hover:bg-gray-50">
              <td className="py-4">
                <div>
                  <p className="font-medium">{solicitacao.funcao}</p>
                  <p className="text-sm text-gray-500">{solicitacao.gestao}</p>
                </div>
              </td>
              <td className="py-4">{solicitacao.setor}</td>
              <td className="py-4">
                <div className="text-sm">
                  <p><span className="text-gray-500">Origem:</span> {solicitacao.unidade_origem}</p>
                  <p><span className="text-gray-500">Atuação:</span> {solicitacao.unidade_atuacao}</p>
                </div>
              </td>
              <td className="py-4">
                <Badge variant="outline">{solicitacao.tipo_contrato}</Badge>
                {solicitacao.pcd && (
                  <Badge variant="secondary" className="ml-1">PCD</Badge>
                )}
              </td>
              <td className="py-4 text-sm text-gray-600">
                {format(new Date(solicitacao.criado_em), "dd/MM/yyyy", { locale: ptBR })}
              </td>
              <td className="py-4">
                <Badge className={STATUS_CONFIG[solicitacao.status]?.color || 'bg-gray-100'}>
                  {STATUS_CONFIG[solicitacao.status]?.label || solicitacao.status}
                </Badge>
              </td>
              <td className="py-4">
                <Select
                  value={solicitacao.status}
                  onValueChange={(value) => handleStatusChange(solicitacao.id, value)}
                >
                  <SelectTrigger className="w-[160px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_ORDER.map((status) => (
                      <SelectItem key={status} value={status}>
                        {STATUS_CONFIG[status]?.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">CRM - Gestão de Vagas</h1>
        <p className="text-gray-600">Gerencie as solicitações de abertura de vagas</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STATUS_ORDER.map((status) => (
          <Card key={status} className="bg-white">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{statusCounts[status] || 0}</p>
                  <p className="text-xs text-gray-600">{STATUS_CONFIG[status]?.label}</p>
                </div>
                <div className={`p-2 rounded-full ${STATUS_CONFIG[status]?.color}`}>
                  {STATUS_CONFIG[status]?.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="formulario" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nova Solicitação
          </TabsTrigger>
          <TabsTrigger value="lista" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Visualizar ({solicitacoes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="formulario" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-casa-blue" />
                Abertura de Vaga
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Unidade de Origem */}
                  <div className="space-y-2">
                    <Label htmlFor="unidade_origem">Unidade de Origem *</Label>
                    <Select
                      value={formData.unidade_origem}
                      onValueChange={(value) => setFormData({ ...formData, unidade_origem: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a unidade" />
                      </SelectTrigger>
                      <SelectContent>
                        {UNIDADES.map(unidade => (
                          <SelectItem key={unidade} value={unidade}>{unidade}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Unidade de Atuação */}
                  <div className="space-y-2">
                    <Label htmlFor="unidade_atuacao">Unidade de Atuação *</Label>
                    <Select
                      value={formData.unidade_atuacao}
                      onValueChange={(value) => setFormData({ ...formData, unidade_atuacao: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a unidade" />
                      </SelectTrigger>
                      <SelectContent>
                        {UNIDADES.map(unidade => (
                          <SelectItem key={unidade} value={unidade}>{unidade}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Função */}
                  <div className="space-y-2">
                    <Label htmlFor="funcao">Função *</Label>
                    {funcoes.length > 0 ? (
                      <Select
                        value={formData.funcao}
                        onValueChange={(value) => setFormData({ ...formData, funcao: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a função" />
                        </SelectTrigger>
                        <SelectContent>
                          {funcoes.map(f => (
                            <SelectItem key={f.id} value={f.nome}>{f.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        id="funcao"
                        value={formData.funcao}
                        onChange={(e) => setFormData({ ...formData, funcao: e.target.value })}
                        placeholder="Ex: Enfermeiro, Técnico de Enfermagem"
                        required
                      />
                    )}
                  </div>

                  {/* Setor */}
                  <div className="space-y-2">
                    <Label htmlFor="setor">Setor *</Label>
                    {setores.length > 0 ? (
                      <Select
                        value={formData.setor}
                        onValueChange={(value) => setFormData({ ...formData, setor: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o setor" />
                        </SelectTrigger>
                        <SelectContent>
                          {setores.map(s => (
                            <SelectItem key={s.id} value={s.nome}>{s.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        id="setor"
                        value={formData.setor}
                        onChange={(e) => setFormData({ ...formData, setor: e.target.value })}
                        placeholder="Ex: UTI, Emergência, Centro Cirúrgico"
                        required
                      />
                    )}
                  </div>

                  {/* Gestão */}
                  <div className="space-y-2">
                    <Label htmlFor="gestao">Gestão *</Label>
                    <Input
                      id="gestao"
                      value={formData.gestao}
                      onChange={(e) => setFormData({ ...formData, gestao: e.target.value })}
                      placeholder="Nome do gestor responsável"
                      required
                    />
                  </div>

                  {/* PCD */}
                  <div className="space-y-2">
                    <Label htmlFor="pcd">PCD *</Label>
                    <Select
                      value={formData.pcd}
                      onValueChange={(value) => setFormData({ ...formData, pcd: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pessoa com Deficiência" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="false">Não</SelectItem>
                        <SelectItem value="true">Sim</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Tipo de Contrato */}
                  <div className="space-y-2">
                    <Label htmlFor="tipo_contrato">Tipo de Contrato *</Label>
                    <Select
                      value={formData.tipo_contrato}
                      onValueChange={(value) => setFormData({ ...formData, tipo_contrato: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CLT">CLT</SelectItem>
                        <SelectItem value="PJ">PJ</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Regime de Trabalho */}
                  <div className="space-y-2">
                    <Label htmlFor="regime_trabalho">Regime de Trabalho *</Label>
                    <Input
                      id="regime_trabalho"
                      value={formData.regime_trabalho}
                      onChange={(e) => setFormData({ ...formData, regime_trabalho: e.target.value })}
                      placeholder="Ex: 12x36, 6x1, Segunda a Sexta"
                      required
                    />
                  </div>
                </div>

                {/* Motivo */}
                <div className="space-y-2">
                  <Label htmlFor="motivo">Motivo da Abertura *</Label>
                  {motivos.length > 0 ? (
                    <Select
                      value={formData.motivo}
                      onValueChange={(value) => setFormData({ ...formData, motivo: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o motivo" />
                      </SelectTrigger>
                      <SelectContent>
                        {motivos.map(m => (
                          <SelectItem key={m.id} value={m.nome}>{m.nome}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Textarea
                      id="motivo"
                      value={formData.motivo}
                      onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                      placeholder="Descreva o motivo da solicitação de abertura da vaga"
                      rows={4}
                      required
                    />
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full md:w-auto bg-casa-blue hover:bg-casa-blue-700"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Enviar Solicitação
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lista" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-casa-blue" />
                  Solicitações de Abertura de Vaga
                </CardTitle>
                <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
                  <Button
                    variant={viewMode === 'lista' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('lista')}
                    className={viewMode === 'lista' ? 'bg-casa-blue hover:bg-casa-blue-700' : ''}
                  >
                    <List className="h-4 w-4 mr-1" />
                    Lista
                  </Button>
                  <Button
                    variant={viewMode === 'kanban' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('kanban')}
                    className={viewMode === 'kanban' ? 'bg-casa-blue hover:bg-casa-blue-700' : ''}
                  >
                    <LayoutGrid className="h-4 w-4 mr-1" />
                    Kanban
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-casa-blue" />
                </div>
              ) : solicitacoes.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Nenhuma solicitação encontrada</p>
                  <p className="text-sm">Crie uma nova solicitação na aba "Nova Solicitação"</p>
                </div>
              ) : viewMode === 'kanban' ? (
                <KanbanView />
              ) : (
                <ListView />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
