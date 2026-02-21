
import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Briefcase, 
  Star,
  FileText,
  Download,
  CheckCircle,
  Clock,
  MessageSquare,
  ArrowLeft
} from 'lucide-react';
import Image from 'next/image';
import CandidateActions from '@/components/candidate-actions';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { id: string };
}

export default async function CandidateDetailsPage({ params }: PageProps) {
  const candidato = await prisma.candidatos.findUnique({
    where: { id: params.id },
    include: {
      vaga: true,
    },
  });

  if (!candidato) {
    notFound();
  }

  const formatDate = (date: Date | null | undefined) => {
    if (!date) return 'Não disponível';
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SELECIONADO_PARA_ENTREVISTA':
        return (
          <Badge className="bg-green-100 text-green-700 border-green-200">
            <CheckCircle className="h-4 w-4 mr-1" />
            Selecionado para Entrevista
          </Badge>
        );
      case 'AGUARDANDO':
        return (
          <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">
            <Clock className="h-4 w-4 mr-1" />
            Aguardando Análise
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Detalhes do Candidato
          </h1>
          <p className="text-gray-600">
            Visualize todas as informações e avaliações do candidato
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/candidatos">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <a 
            href={`/api/candidatos/relatorio?id=${candidato.id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Download className="h-4 w-4 mr-2" />
              Gerar Relatório
            </Button>
          </a>
        </div>
      </div>

      {/* Informações Principais */}
      <Card className="bg-white shadow-lg">
        <CardHeader>
          <div className="flex justify-between items-start">
            <CardTitle className="text-xl text-gray-900">
              Informações Pessoais
            </CardTitle>
            {getStatusBadge(candidato.status)}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">Nome Completo</p>
                  <p className="font-medium text-gray-900">{candidato.nome}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium text-gray-900">{candidato.email}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">Telefone</p>
                  <p className="font-medium text-gray-900">{candidato.telefone}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">Data de Nascimento</p>
                  <p className="font-medium text-gray-900">
                    {new Date(candidato.data_nascimento).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Briefcase className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">Vaga</p>
                  <p className="font-medium text-gray-900">{candidato.vaga.titulo}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">Data de Candidatura</p>
                  <p className="font-medium text-gray-900">
                    {formatDate(candidato.criado_em)}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <FileText className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">Currículo</p>
                  <a 
                    href={`/api/download?key=${encodeURIComponent(candidato.curriculo_url)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 font-medium flex items-center"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Baixar Currículo
                  </a>
                </div>
              </div>

              {candidato.foto_url && (
                <div className="flex items-center space-x-3">
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-gray-100">
                    <Image
                      src={`/api/download?key=${encodeURIComponent(candidato.foto_url)}`}
                      alt={candidato.nome}
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Avaliação do Currículo */}
      <Card className="bg-white shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl text-gray-900 flex items-center">
            <Star className="h-5 w-5 mr-2 text-yellow-500" />
            Avaliação do Currículo (IA)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Star className="h-6 w-6 text-yellow-500" />
                <span className="text-2xl font-bold text-gray-900">
                  {candidato.nota || 0}/5
                </span>
              </div>
              {candidato.nota && candidato.nota >= 4 && (
                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                  Candidato em Destaque
                </Badge>
              )}
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 font-medium mb-2">Insight da IA:</p>
              <p className="text-gray-800">
                {candidato.insight || 'Análise em andamento...'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Perguntas e Respostas */}
      <Card className="bg-white shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl text-gray-900 flex items-center">
            <MessageSquare className="h-5 w-5 mr-2 text-blue-500" />
            Perguntas e Respostas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {candidato.perguntas.map((pergunta, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4">
                <p className="font-medium text-gray-900 mb-2">
                  {index + 1}. {pergunta}
                </p>
                {candidato.respostas[index] ? (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Resposta:</span> {candidato.respostas[index]}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">
                    Aguardando resposta do candidato
                  </p>
                )}
              </div>
            ))}

            {candidato.respondido_em && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600">
                  Respondido em: {formatDate(candidato.respondido_em)}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Avaliação das Respostas */}
      {candidato.avaliacao_ia && (
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900 flex items-center">
              <Star className="h-5 w-5 mr-2 text-purple-500" />
              Avaliação das Respostas (IA)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Star className="h-6 w-6 text-purple-500" />
                <span className="text-2xl font-bold text-gray-900">
                  {candidato.nota_respostas || 0}/5
                </span>
              </div>
              
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 font-medium mb-2">Avaliação Completa:</p>
                <p className="text-gray-800 whitespace-pre-wrap">
                  {candidato.avaliacao_ia}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Parecer da Entrevista Presencial */}
      <CandidateActions candidato={candidato} />
    </div>
  );
}
