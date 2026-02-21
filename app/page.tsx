
import { prisma } from '@/lib/db';
import { JobCard } from '@/components/job-card';
import { Header } from '@/components/header';
import { Hero } from '@/components/hero';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const vagas = await prisma.vagas.findMany({
    where: {
      status: 'ABERTA',
    },
    orderBy: {
      criado_em: 'desc',
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-casa-blue-50 to-casa-orange-50">
      <Header />
      <section data-section="features">
        <Hero />
      </section>
      
      <section className="py-16 px-4" data-section="vagas">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-casa-blue mb-4">
              Vagas Abertas
            </h2>
            <p className="text-lg text-gray-600">
              Encontre a oportunidade perfeita para sua carreira
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vagas?.map((vaga) => (
              <JobCard key={vaga.id} vaga={vaga} />
            ))}
          </div>

          {vagas?.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">
                Não há vagas abertas no momento. Volte em breve!
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
