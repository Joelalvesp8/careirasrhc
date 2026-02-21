
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { candidatoId } = await req.json();

    if (!candidatoId) {
      return NextResponse.json(
        { error: 'Candidate ID is required' },
        { status: 400 }
      );
    }

    const candidato = await prisma.candidatos.findUnique({
      where: { id: candidatoId },
      include: { vaga: true },
    });

    if (!candidato) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    if (!candidato?.perguntas || candidato?.perguntas?.length === 0) {
      return NextResponse.json(
        { error: 'No interview questions available' },
        { status: 404 }
      );
    }

    // In a real application, this is where you would integrate with
    // an external system to send the questions (email, webhook, etc.)
    // For now, we just return the questions
    
    return NextResponse.json({
      success: true,
      candidato: {
        id: candidato?.id,
        nome: candidato?.nome,
        email: candidato?.email,
        vaga: candidato?.vaga?.titulo,
      },
      perguntas: candidato?.perguntas,
      message: 'Interview questions retrieved successfully'
    });

  } catch (error) {
    console.error('Error sending questions:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
