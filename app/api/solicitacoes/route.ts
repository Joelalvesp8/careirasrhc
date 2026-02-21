import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET - Listar todas as solicitações
export async function GET() {
  try {
    const solicitacoes = await prisma.solicitacaoVaga.findMany({
      orderBy: { criado_em: 'desc' },
      include: {
        historico: {
          orderBy: { criado_em: 'asc' }
        }
      }
    });
    return NextResponse.json(solicitacoes);
  } catch (error) {
    console.error('Erro ao buscar solicitações:', error);
    return NextResponse.json({ error: 'Erro ao buscar solicitações' }, { status: 500 });
  }
}

// POST - Criar nova solicitação
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const data = await request.json();
    
    // Buscar nome do usuário
    let userName: string | null = null;
    if (session?.user?.id) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { name: true }
      });
      userName = user?.name || session.user.email || null;
    }

    const solicitacao = await prisma.solicitacaoVaga.create({
      data: {
        unidade_origem: data.unidade_origem,
        unidade_atuacao: data.unidade_atuacao,
        funcao: data.funcao,
        setor: data.setor,
        gestao: data.gestao,
        pcd: data.pcd === true || data.pcd === 'true',
        tipo_contrato: data.tipo_contrato,
        motivo: data.motivo,
        regime_trabalho: data.regime_trabalho,
        criado_por: session?.user?.id || null,
        criado_por_nome: userName,
        historico: {
          create: {
            status_anterior: null,
            status_novo: 'SOLICITADA',
            usuario_id: session?.user?.id || null,
            usuario_nome: userName,
            observacao: 'Solicitação criada'
          }
        }
      }
    });

    return NextResponse.json(solicitacao, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar solicitação:', error);
    return NextResponse.json({ error: 'Erro ao criar solicitação' }, { status: 500 });
  }
}

// PATCH - Atualizar status da solicitação
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const data = await request.json();
    const { id, status, motivo_conclusao, observacao } = data;

    if (!id || !status) {
      return NextResponse.json({ error: 'ID e status são obrigatórios' }, { status: 400 });
    }

    // Buscar solicitação atual
    const solicitacaoAtual = await prisma.solicitacaoVaga.findUnique({
      where: { id }
    });

    if (!solicitacaoAtual) {
      return NextResponse.json({ error: 'Solicitação não encontrada' }, { status: 404 });
    }

    // Buscar nome do usuário
    let userName: string | null = null;
    if (session?.user?.id) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { name: true }
      });
      userName = user?.name || session.user.email || null;
    }

    // Determinar se é conclusão
    const isConclusao = status === 'ENVIADO_SESMT' || status === 'CANCELADA';

    // Atualizar solicitação e criar histórico em uma transação
    const solicitacao = await prisma.$transaction(async (tx) => {
      // Criar registro de histórico
      await tx.solicitacaoHistorico.create({
        data: {
          solicitacao_id: id,
          status_anterior: solicitacaoAtual.status,
          status_novo: status,
          usuario_id: session?.user?.id || null,
          usuario_nome: userName,
          observacao: observacao || null
        }
      });

      // Atualizar solicitação
      return tx.solicitacaoVaga.update({
        where: { id },
        data: { 
          status,
          concluido_em: isConclusao ? new Date() : undefined,
          motivo_conclusao: motivo_conclusao || undefined
        },
        include: {
          historico: {
            orderBy: { criado_em: 'asc' }
          }
        }
      });
    });

    return NextResponse.json(solicitacao);
  } catch (error) {
    console.error('Erro ao atualizar solicitação:', error);
    return NextResponse.json({ error: 'Erro ao atualizar solicitação' }, { status: 500 });
  }
}
