
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Search, 
  Filter, 
  Eye, 
  Star, 
  Calendar, 
  Mail, 
  Phone,
  Download,
  CheckCircle,
  Clock,
  Link2,
  Send
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Candidato, Vaga } from '@/lib/types';

interface CandidatesPanelProps {
  candidatos: (Candidato & { vaga: Vaga | null })[];
  vagas: Pick<Vaga, 'id' | 'titulo'>[];
}

export function CandidatesPanel({ candidatos, vagas }: CandidatesPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVaga, setSelectedVaga] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Detectar candidatos que se aplicaram para múltiplas vagas
  const candidatosComMultiplasVagas = useMemo(() => {
    const emailCount: Record<string, number> = {};
    candidatos?.forEach((candidato) => {
      emailCount[candidato.email] = (emailCount[candidato.email] || 0) + 1;
    });
    return emailCount;
  }, [candidatos]);

  const filteredCandidatos = useMemo(() => {
    return candidatos?.filter((candidato) => {
      const matchesSearch = 
        candidato?.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidato?.email?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesVaga = selectedVaga === 'all' || candidato?.vaga_id === selectedVaga;
      const matchesStatus = selectedStatus === 'all' || candidato?.status === selectedStatus;

      return matchesSearch && matchesVaga && matchesStatus;
    });
  }, [candidatos, searchTerm, selectedVaga, selectedStatus]);

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SELECIONADO_PARA_ENTREVISTA':
        return (
          <Badge className="bg-green-100 text-green-700 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Selecionado
          </Badge>
        );
      case 'AGUARDANDO':
        return (
          <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">
            <Clock className="h-3 w-3 mr-1" />
            Aguardando
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            {status}
          </Badge>
        );
    }
  };

  const handleSelectForInterview = async (candidatoId: string) => {
    try {
      const response = await fetch('/api/candidatos/status', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidatoId,
          status: 'SELECIONADO_PARA_ENTREVISTA'
        }),
      });

      if (response.ok) {
        toast.success('Candidato selecionado para entrevista!');
        // Refresh page to update status
        window.location.reload();
      } else {
        toast.error('Erro ao atualizar status');
      }
    } catch (error) {
      toast.error('Erro ao atualizar status');
      console.error('Error:', error);
    }
  };

  const handleGerarLink = async (candidatoId: string, candidatoNome: string) => {
    try {
      const response = await fetch('/api/gerar-link-resposta', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ candidatoId }),
      });

      if (response.ok) {
        const data = await response.json();
        
        // Copiar link para área de transferência
        try {
          await navigator.clipboard.writeText(data.link);
          toast.success(`Link copiado! Envie para ${candidatoNome}`, {
            description: data.mensagem,
            duration: 5000,
          });
        } catch (clipboardError) {
          // Fallback para navegadores mais antigos
          const textArea = document.createElement('textarea');
          textArea.value = data.link;
          textArea.style.position = 'fixed';
          textArea.style.left = '-999999px';
          document.body.appendChild(textArea);
          textArea.select();
          try {
            document.execCommand('copy');
            toast.success(`Link copiado! Envie para ${candidatoNome}`, {
              description: data.mensagem,
              duration: 5000,
            });
          } catch (err) {
            toast.error('Erro ao copiar link. Por favor, tente novamente.');
          }
          document.body.removeChild(textArea);
        }
      } else {
        const error = await response.json();
        toast.error(error.error || 'Erro ao gerar link');
      }
    } catch (error) {
      toast.error('Erro ao gerar link de resposta');
      console.error('Error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="bg-white shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-lg text-gray-900">
            <Filter className="h-5 w-5 mr-2 text-blue-500" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search" className="flex items-center text-sm font-medium">
                <Search className="h-4 w-4 mr-2 text-blue-500" />
                Buscar por Nome/Email
              </Label>
              <Input
                id="search"
                placeholder="Digite nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Filtrar por Vaga</Label>
              <Select value={selectedVaga} onValueChange={setSelectedVaga}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas as vagas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as vagas</SelectItem>
                  {vagas?.map((vaga) => (
                    <SelectItem key={vaga?.id} value={vaga?.id || ""}>
                      {vaga?.titulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Filtrar por Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="AGUARDANDO">Aguardando</SelectItem>
                  <SelectItem value="SELECIONADO_PARA_ENTREVISTA">Selecionado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card className="bg-white shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900">
            Candidatos ({filteredCandidatos?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredCandidatos?.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto mb-4 w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-600">
                Nenhum candidato encontrado com os filtros aplicados
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Candidato</TableHead>
                    <TableHead>Vaga</TableHead>
                    <TableHead>Nota IA</TableHead>
                    <TableHead>Insight</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCandidatos?.map((candidato, index) => (
                    <motion.tr
                      key={candidato?.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.4 }}
                    >
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-900 flex items-center gap-2">
                            {candidato?.nome}
                            {candidatosComMultiplasVagas[candidato.email] > 1 && (
                              <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">
                                {candidatosComMultiplasVagas[candidato.email]} vagas
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-gray-600 flex items-center mt-1">
                            <Mail className="h-3 w-3 mr-1" />
                            {candidato?.email}
                          </div>
                          <div className="text-sm text-gray-600 flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            {candidato?.telefone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-gray-700">
                          {candidato?.vaga?.titulo || 'Vaga não encontrada'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {candidato?.nota ? (
                            <div className="flex items-center">
                              <Star className={`h-4 w-4 mr-1 ${
                                candidato?.nota >= 4 ? 'text-yellow-500' : 'text-gray-400'
                              }`} />
                              <span className={`font-semibold ${
                                candidato?.nota >= 4 ? 'text-green-600' : 'text-gray-600'
                              }`}>
                                {candidato?.nota}/5
                              </span>
                              {candidato?.nota >= 4 && (
                                <Badge className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-200">
                                  Destaque
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">Analisando...</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          {candidato?.insight ? (
                            <p className="text-sm text-gray-600 truncate">
                              {candidato?.insight}
                            </p>
                          ) : (
                            <span className="text-gray-400 text-sm">Analisando...</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(candidato?.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-4 w-4 mr-1" />
                          {formatDate(candidato?.criado_em)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2 flex-wrap gap-2">
                          <Link href={`/admin/candidatos/${candidato?.id}`}>
                            <Button size="sm" variant="outline">
                              <Eye className="h-4 w-4 mr-1" />
                              Ver Detalhes
                            </Button>
                          </Link>
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleGerarLink(candidato?.id, candidato?.nome)}
                            className="border-blue-300 text-blue-700 hover:bg-blue-50"
                          >
                            <Send className="h-4 w-4 mr-1" />
                            Copiar Link
                          </Button>

                          {candidato?.status === 'AGUARDANDO' && (
                            <Button
                              size="sm"
                              onClick={() => handleSelectForInterview(candidato?.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Selecionar
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
