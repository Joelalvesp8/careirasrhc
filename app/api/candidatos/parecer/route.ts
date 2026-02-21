
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session || !session.user?.email) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { candidatoId, parecer } = body;

    if (!candidatoId || !parecer) {
      return NextResponse.json(
        { error: 'Dados incompletos' },
        { status: 400 }
      );
    }

    // Verificar se o candidato existe
    const candidato = await prisma.candidatos.findUnique({
      where: { id: candidatoId },
    });

    if (!candidato) {
      return NextResponse.json(
        { error: 'Candidato não encontrado' },
        { status: 404 }
      );
    }

    // Atualizar o parecer
    const updated = await prisma.candidatos.update({
      where: { id: candidatoId },
      data: {
        parecer_entrevista: parecer,
        entrevista_realizada_em: new Date(),
      },
    });

    console.log('✅ Parecer atualizado com sucesso:', {
      candidatoId,
      parecerLength: parecer.length,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      candidato: updated,
    });
  } catch (error) {
    console.error('❌ Erro ao salvar parecer:', error);
    return NextResponse.json(
      { error: 'Erro ao salvar parecer' },
      { status: 500 }
    );
  }
}
