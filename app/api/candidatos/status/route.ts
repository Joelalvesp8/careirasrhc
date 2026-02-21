
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { candidatoId, status } = await req.json();

    if (!candidatoId || !status) {
      return NextResponse.json(
        { error: 'Candidate ID and status are required' },
        { status: 400 }
      );
    }

    const candidato = await prisma.candidatos.update({
      where: { id: candidatoId },
      data: { status },
    });

    return NextResponse.json({ 
      success: true, 
      candidato,
      message: 'Status atualizado com sucesso!' 
    });

  } catch (error) {
    console.error('Error updating candidate status:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
