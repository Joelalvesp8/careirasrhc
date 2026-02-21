
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = "force-dynamic";

// GET - Buscar perguntas pelo token
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Token não fornecido' },
        { status: 400 }
      );
    }

    const candidato = await prisma.candidatos.findUnique({
      where: { token_resposta: token },
      include: { vaga: true },
    });

    if (!candidato) {
      console.error(`[RESPONDER GET] Token não encontrado: ${token}`);
      return NextResponse.json(
        { error: 'Token inválido' },
        { status: 404 }
      );
    }

    console.log(`[RESPONDER GET] Candidatura encontrada:`, {
      candidato_id: candidato.id,
      nome: candidato.nome,
      email: candidato.email,
      vaga_id: candidato.vaga_id,
      vaga_titulo: candidato.vaga.titulo,
      token_resposta: candidato.token_resposta,
      tem_respostas: candidato.respostas?.length > 0,
      numero_respostas: candidato.respostas?.length || 0,
    });

    // Verificar se ESTA candidatura específica já foi respondida
    const jaRespondido = candidato?.respostas && candidato.respostas.length > 0;

    return NextResponse.json({
      candidato: {
        id: candidato?.id,
        nome: candidato?.nome,
        vaga: {
          titulo: candidato?.vaga?.titulo
        }
      },
      perguntas: candidato?.perguntas || [],
      jaRespondido,
    });

  } catch (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar perguntas' },
      { status: 500 }
    );
  }
}

// POST - Salvar respostas do candidato
export async function POST(req: NextRequest) {
  try {
    const { token, respostas } = await req.json();

    if (!token || !respostas || !Array.isArray(respostas)) {
      return NextResponse.json(
        { error: 'Dados inválidos' },
        { status: 400 }
      );
    }

    const candidato = await prisma.candidatos.findUnique({
      where: { token_resposta: token },
      include: { vaga: true },
    });

    if (!candidato) {
      console.error(`[RESPONDER POST] Token não encontrado: ${token}`);
      return NextResponse.json(
        { error: 'Token inválido' },
        { status: 404 }
      );
    }

    console.log(`[RESPONDER POST] Tentativa de envio de respostas:`, {
      candidato_id: candidato.id,
      nome: candidato.nome,
      email: candidato.email,
      vaga_id: candidato.vaga_id,
      vaga_titulo: candidato.vaga?.titulo,
      token_resposta: candidato.token_resposta,
      ja_tem_respostas: candidato.respostas?.length > 0,
      numero_respostas_existentes: candidato.respostas?.length || 0,
    });

    // Verificar se ESTA candidatura específica já foi respondida
    if (candidato?.respostas && candidato.respostas.length > 0) {
      console.error(`[RESPONDER POST] Candidatura já respondida:`, {
        candidato_id: candidato.id,
        respondido_em: candidato.respondido_em,
      });
      return NextResponse.json(
        { error: 'Você já respondeu estas perguntas' },
        { status: 400 }
      );
    }

    // Atualizar com as respostas
    await prisma.candidatos.update({
      where: { id: candidato?.id },
      data: {
        respostas,
        respondido_em: new Date(),
      },
    });

    // Iniciar análise com IA automaticamente
    try {
      await fetch(`${process.env.NEXTAUTH_URL}/api/avaliar-respostas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidatoId: candidato?.id,
        }),
      });
    } catch (error) {
      console.error('Error triggering AI analysis:', error);
      // Não falhar se a análise não funcionar, as respostas já foram salvas
    }

    return NextResponse.json({
      success: true,
      message: 'Respostas salvas com sucesso',
    });

  } catch (error) {
    console.error('Error saving answers:', error);
    return NextResponse.json(
      { error: 'Erro ao salvar respostas' },
      { status: 500 }
    );
  }
}
