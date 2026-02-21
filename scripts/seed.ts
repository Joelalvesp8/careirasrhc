
import { PrismaClient } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminEmail = 'diretoria.medica@grupohospitalcasa.com.br';
  const adminPassword = '12345';
  const hashedPassword = await bcryptjs.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: 'ADMIN', // Ensure admin has ADMIN role
    },
    create: {
      email: adminEmail,
      name: 'Diretoria Médica',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  console.log('Created admin user:', adminUser.email);

  // Create sample jobs
  const vagasAmostra = [
    {
      titulo: 'Desenvolvedor Frontend React',
      requisitos_basicos: `• Experiência com React.js e TypeScript
• Conhecimento em HTML5, CSS3 e JavaScript ES6+
• Familiaridade com ferramentas de versionamento (Git)
• Experiência com APIs REST
• Conhecimento em responsive design`,
      diferenciais: `• Experiência com Next.js
• Conhecimento em Tailwind CSS
• Experiência com testes automatizados (Jest, Testing Library)
• Familiaridade com metodologias ágeis
• Conhecimento em UX/UI design`,
      status: 'ABERTA' as const
    },
    {
      titulo: 'Analista de Marketing Digital',
      requisitos_basicos: `• Graduação em Marketing, Comunicação ou áreas afins
• Experiência com Google Ads e Facebook Ads
• Conhecimento em Google Analytics
• Habilidades em criação de conteúdo
• Experiência em gestão de redes sociais`,
      diferenciais: `• Certificações Google (Ads, Analytics)
• Experiência com SEO/SEM
• Conhecimento em automação de marketing
• Experiência com e-mail marketing
• Habilidades em design gráfico`,
      status: 'ABERTA' as const
    }
  ];

  for (const vaga of vagasAmostra) {
    const existingVaga = await prisma.vagas.findFirst({
      where: { titulo: vaga.titulo },
    });

    if (!existingVaga) {
      await prisma.vagas.create({
        data: vaga,
      });
      console.log('Created job:', vaga.titulo);
    } else {
      console.log('Job already exists:', vaga.titulo);
    }
  }

  console.log('Created sample jobs');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
