
'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Star, Clock, Eye } from 'lucide-react';
import Link from 'next/link';
import { Candidato } from '@/lib/types';

interface RecentCandidatesProps {
  candidates: (Candidato & { vaga: { titulo: string } | null })[];
}

export function RecentCandidates({ candidates }: RecentCandidatesProps) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SELECIONADO_PARA_ENTREVISTA':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'AGUARDANDO':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'SELECIONADO_PARA_ENTREVISTA':
        return 'Selecionado';
      case 'AGUARDANDO':
        return 'Aguardando';
      default:
        return status;
    }
  };

  return (
    <Card className="bg-white shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg text-gray-900 flex items-center">
          <Users className="h-5 w-5 mr-2 text-green-500" />
          Candidatos Recentes
        </CardTitle>
      </CardHeader>
      <CardContent>
        {candidates?.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum candidato ainda</p>
          </div>
        ) : (
          <div className="space-y-3">
            {candidates?.map((candidate, index) => (
              <motion.div
                key={candidate?.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <div>
                      <p className="font-medium text-gray-900">
                        {candidate?.nome}
                      </p>
                      <p className="text-sm text-gray-600">
                        {candidate?.vaga?.titulo}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge 
                          variant="secondary" 
                          className={getStatusColor(candidate?.status)}
                        >
                          {getStatusText(candidate?.status)}
                        </Badge>
                        {candidate?.nota && candidate?.nota >= 4 && (
                          <div className="flex items-center text-yellow-600">
                            <Star className="h-3 w-3 mr-1" />
                            <span className="text-xs font-medium">
                              Nota {candidate?.nota}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Clock className="h-4 w-4" />
                  <span>{formatDate(candidate?.criado_em)}</span>
                  <Link href={`/admin/candidatos/${candidate?.id}`}>
                    <Button size="sm" variant="outline" className="ml-2">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
            
            {candidates?.length > 0 && (
              <div className="pt-3 border-t">
                <Link href="/admin/candidatos">
                  <Button variant="ghost" className="w-full">
                    Ver todos os candidatos
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
