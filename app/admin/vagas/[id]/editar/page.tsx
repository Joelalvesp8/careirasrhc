
import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Briefcase } from 'lucide-react';
import { EditJobForm } from '@/components/edit-job-form';

interface EditJobPageProps {
  params: {
    id: string;
  };
}

export const dynamic = 'force-dynamic';

export default async function EditJobPage({ params }: EditJobPageProps) {
  const vaga = await prisma.vagas.findUnique({
    where: {
      id: params.id,
    },
  });

  if (!vaga) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <Edit className="h-8 w-8 mr-3 text-[#001A72]" />
          Editar Vaga
        </h1>
        <p className="text-gray-600">
          Atualize as informações da vaga: <strong>{vaga.titulo}</strong>
        </p>
      </div>

      <Card className="bg-white shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl text-gray-900 flex items-center">
            <Briefcase className="h-6 w-6 mr-2 text-[#001A72]" />
            Informações da Vaga
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EditJobForm vaga={vaga} />
        </CardContent>
      </Card>
    </div>
  );
}
