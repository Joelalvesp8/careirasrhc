
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { randomBytes } from 'crypto';

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { candidatoId } = await req.json();

    if (!candidatoId) {
      return NextResponse.json(
        { error: 'ID do candidato não fornecido' },
        { status: 400 }
      );
    }

    const candidato = await prisma.candidatos.findUnique({
      where: { id: candidatoId },
      include: {
        vaga: true,
      }
    });

    if (!candidato) {
      console.error(`[GERAR LINK] Candidato não encontrado: ${candidatoId}`);
      return NextResponse.json(
        { error: 'Candidato não encontrado' },
        { status: 404 }
      );
    }

    console.log(`[GERAR LINK] Dados do candidato:`, {
      candidato_id: candidato.id,
      nome: candidato.nome,
      email: candidato.email,
      vaga_id: candidato.vaga_id,
      vaga_titulo: candidato.vaga.titulo,
      token_existente: candidato.token_resposta,
      tem_perguntas: candidato.perguntas?.length > 0,
      numero_perguntas: candidato.perguntas?.length || 0,
    });

    if (!candidato?.perguntas || candidato?.perguntas?.length === 0) {
      return NextResponse.json(
        { error: 'Nenhuma pergunta gerada para este candidato' },
        { status: 400 }
      );
    }

    // Sempre garantir que existe um token único para esta candidatura
    let token = candidato?.token_resposta;
    if (!token) {
      // Gerar um token único para esta candidatura específica (candidato + vaga)
      let isUnique = false;
      while (!isUnique) {
        token = randomBytes(32).toString('hex');
        
        // Verificar se o token já existe em outra candidatura
        const existingToken = await prisma.candidatos.findUnique({
          where: { token_resposta: token },
        });
        
        if (!existingToken) {
          isUnique = true;
        }
      }
      
      // Atualizar a candidatura com o novo token único
      await prisma.candidatos.update({
        where: { id: candidatoId },
        data: { token_resposta: token },
      });
      
      console.log(`[GERAR LINK] Novo token gerado:`, {
        candidato_id: candidatoId,
        token_gerado: token,
      });
    } else {
      console.log(`[GERAR LINK] Token já existente:`, {
        candidato_id: candidatoId,
        token_existente: token,
      });
    }

    const link = `${process.env.NEXTAUTH_URL}/responder/${token}`;

    console.log(`[GERAR LINK] Link gerado com sucesso:`, {
      candidato_id: candidatoId,
      link,
      token,
    });

    return NextResponse.json({
      success: true,
      link,
      token,
      candidato: {
        nome: candidato.nome,
        email: candidato.email,
      },
      vaga: {
        titulo: candidato.vaga.titulo,
      },
      mensagem: `Link gerado para ${candidato.nome} - Vaga: ${candidato.vaga.titulo}`,
    });

  } catch (error) {
    console.error('Error generating answer link:', error);
    return NextResponse.json(
      { error: 'Erro ao gerar link de resposta' },
      { status: 500 }
    );
  }
}
