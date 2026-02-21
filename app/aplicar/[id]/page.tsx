
import { prisma } from '@/lib/db';
import { ApplicationForm } from '@/components/application-form';
import { Header } from '@/components/header';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, Star } from 'lucide-react';

interface ApplicationPageProps {
  params: {
    id: string;
  };
}

export const dynamic = 'force-dynamic';

export default async function ApplicationPage({ params }: ApplicationPageProps) {
  const vaga = await prisma.vagas.findUnique({
    where: {
      id: params.id,
    },
  });

  if (!vaga) {
    notFound();
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between mb-4">
                <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                  {vaga?.status}
                </Badge>
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="h-4 w-4 mr-1" />
                  Publicada em {formatDate(vaga?.criado_em)}
                </div>
              </div>
              <CardTitle className="text-3xl text-gray-900">
                {vaga?.titulo}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg text-gray-800 mb-3 flex items-center">
                  <Users className="h-5 w-5 mr-2 text-blue-500" />
                  Requisitos Básicos
                </h3>
                <div className="bg-casa-blue-50 rounded-lg p-4">
                  <p className="text-gray-700 whitespace-pre-line">
                    {vaga?.requisitos_basicos}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg text-gray-800 mb-3 flex items-center">
                  <Star className="h-5 w-5 mr-2 text-amber-500" />
                  Diferenciais
                </h3>
                <div className="bg-amber-50 rounded-lg p-4">
                  <p className="text-gray-700 whitespace-pre-line">
                    {vaga?.diferenciais}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl text-gray-900 flex items-center">
                <MapPin className="h-6 w-6 mr-2 text-blue-500" />
                Candidatar-se à Vaga
              </CardTitle>
              <p className="text-gray-600">
                Preencha o formulário abaixo com suas informações para se candidatar a esta vaga.
              </p>
            </CardHeader>
            <CardContent>
              <ApplicationForm vagaId={vaga?.id} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
