
import { CreateJobForm } from '@/components/create-job-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Briefcase } from 'lucide-react';

export default function CreateJobPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <Plus className="h-8 w-8 mr-3 text-blue-500" />
          Cadastrar Nova Vaga
        </h1>
        <p className="text-gray-600">
          Preencha as informações abaixo para criar uma nova oportunidade de emprego
        </p>
      </div>

      <Card className="bg-white shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl text-gray-900 flex items-center">
            <Briefcase className="h-6 w-6 mr-2 text-blue-500" />
            Informações da Vaga
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CreateJobForm />
        </CardContent>
      </Card>
    </div>
  );
}
