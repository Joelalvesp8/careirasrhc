
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = "force-dynamic";

// GET - Buscar uma vaga específica
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const vaga = await prisma.vagas.findUnique({
      where: {
        id: params.id,
      },
      include: {
        _count: {
          select: { candidatos: true }
        }
      }
    });

    if (!vaga) {
      return NextResponse.json(
        { error: 'Vaga não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json(vaga);
  } catch (error) {
    console.error('Error fetching job:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// PATCH - Atualizar uma vaga
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const vaga = await prisma.vagas.update({
      where: {
        id: params.id,
      },
      data: {
        titulo,
        requisitos_basicos,
        diferenciais,
        status,
      },
    });

    return NextResponse.json({ 
      success: true, 
      vaga,
      message: 'Vaga atualizada com sucesso!' 
    });

  } catch (error) {
    console.error('Error updating job:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Deletar uma vaga
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    await prisma.vagas.delete({
      where: {
        id: params.id,
      },
    });

    return NextResponse.json({ 
      success: true,
      message: 'Vaga excluída com sucesso!' 
    });

  } catch (error) {
    console.error('Error deleting job:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
