
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { titulo, requisitos_basicos, diferenciais, status } = await req.json();

    if (!titulo || !requisitos_basicos || !diferenciais) {
      return NextResponse.json(
        { error: 'Todos os campos obrigatórios devem ser preenchidos' },
        { status: 400 }
      );
    }

    const vaga = await prisma.vagas.create({
      data: {
        titulo,
        requisitos_basicos,
        diferenciais,
        status: status || 'ABERTA',
      },
    });

    return NextResponse.json({ 
      success: true, 
      vaga,
      message: 'Vaga criada com sucesso!' 
    });

  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const vagas = await prisma.vagas.findMany({
      include: {
        _count: {
          select: { candidatos: true }
        }
      },
      orderBy: {
        criado_em: 'desc',
      },
    });

    return NextResponse.json(vagas);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
