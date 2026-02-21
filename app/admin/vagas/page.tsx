
import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Briefcase, Plus, Edit, Eye, Calendar } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const dynamic = 'force-dynamic';

export default async function GerenciarVagasPage() {
  const vagas = await prisma.vagas.findMany({
    include: {
      candidatos: {
        select: {
          id: true,
        }
      }
    },
    orderBy: {
      criado_em: 'desc'
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Gerenciar Vagas
          </h1>
          <p className="text-gray-600">
            Visualize e gerencie todas as vagas cadastradas
          </p>
        </div>
        <Link href="/admin/vagas/criar">
          <Button className="bg-casa-blue hover:bg-casa-blue-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Nova Vaga
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {vagas.length === 0 ? (
          <Card className="bg-white shadow-lg">
            <CardContent className="py-12 text-center">
              <Briefcase className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Nenhuma vaga cadastrada
              </h3>
              <p className="text-gray-600 mb-6">
                Comece criando sua primeira vaga
              </p>
              <Link href="/admin/vagas/criar">
                <Button className="bg-casa-blue hover:bg-casa-blue-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Cadastrar Vaga
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          vagas.map((vaga) => (
            <Card key={vaga.id} className="bg-white shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Briefcase className="h-5 w-5 text-casa-blue" />
                      <CardTitle className="text-xl text-gray-900">
                        {vaga.titulo}
                      </CardTitle>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {format(new Date(vaga.criado_em), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        {vaga.candidatos.length} candidato(s)
                      </div>
                    </div>
                  </div>
                  <Badge 
                    variant={vaga.status === 'ABERTA' ? 'default' : 'secondary'}
                    className={vaga.status === 'ABERTA' 
                      ? 'bg-green-100 text-green-700 hover:bg-green-100' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-100'}
                  >
                    {vaga.status === 'ABERTA' ? 'Aberta' : 'Fechada'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Requisitos Básicos</h4>
                    <p className="text-sm text-gray-600 whitespace-pre-line line-clamp-3">
                      {vaga.requisitos_basicos}
                    </p>
                  </div>
                  
                  {vaga.diferenciais && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Diferenciais</h4>
                      <p className="text-sm text-gray-600 whitespace-pre-line line-clamp-2">
                        {vaga.diferenciais}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <Link href={`/admin/vagas/${vaga.id}/editar`} className="flex-1">
                      <Button variant="outline" className="w-full border-[#001A72] text-[#001A72] hover:bg-[#001A72]/10">
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                    </Link>
                    <Link href={`/admin/candidatos?vagaId=${vaga.id}`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        <Eye className="h-4 w-4 mr-2" />
                        Ver Candidatos
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
