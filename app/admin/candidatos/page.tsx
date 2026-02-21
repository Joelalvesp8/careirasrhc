
import { prisma } from '@/lib/db';
import { CandidatesPanel } from '@/components/candidates-panel';
import { Users } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function CandidatesPage() {
  const [candidatos, vagas] = await Promise.all([
    prisma.candidatos.findMany({
      include: {
        vaga: true,
      },
      orderBy: {
        criado_em: 'desc',
      },
    }),
    prisma.vagas.findMany({
      select: {
        id: true,
        titulo: true,
      },
      orderBy: {
        titulo: 'asc',
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <Users className="h-8 w-8 mr-3 text-green-500" />
          Painel de Candidatos
        </h1>
        <p className="text-gray-600">
          Gerencie e analise todos os candidatos do sistema
        </p>
      </div>

      <CandidatesPanel candidatos={candidatos} vagas={vagas} />
    </div>
  );
}
