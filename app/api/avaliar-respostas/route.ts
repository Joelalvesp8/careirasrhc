
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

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
      include: { vaga: true },
    });

    if (!candidato) {
      return NextResponse.json(
        { error: 'Candidato não encontrado' },
        { status: 404 }
      );
    }

    if (!candidato?.respostas || candidato?.respostas?.length === 0) {
      return NextResponse.json(
        { error: 'Candidato ainda não respondeu as perguntas' },
        { status: 400 }
      );
    }

    // Preparar o contexto para a IA
    const contexto = `
AVALIAÇÃO DE RESPOSTAS DO CANDIDATO

Vaga: ${candidato?.vaga?.titulo}
Candidato: ${candidato?.nome}

Requisitos da Vaga:
${candidato?.vaga?.requisitos_basicos}

Diferenciais:
${candidato?.vaga?.diferenciais}

Perguntas e Respostas:
${candidato?.perguntas?.map((pergunta, index) => `
Pergunta ${index + 1}: ${pergunta}
Resposta: ${candidato?.respostas[index] || 'Não respondida'}
`).join('\n')}

Por favor, analise as respostas do candidato considerando:
1. Alinhamento com os requisitos da vaga
2. Qualidade e profundidade das respostas
3. Clareza na comunicação
4. Demonstração de conhecimentos e experiências relevantes
5. Fit cultural e motivação

Forneça:
1. Uma nota de 1 a 5 (sendo 5 excelente)
2. Um parecer detalhado com pontos positivos e áreas de atenção
3. Recomendação sobre avançar ou não com o candidato
`;

    // Chamar a API da Abacus.AI
    const response = await fetch('https://apps.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        messages: [{
          role: "user",
          content: contexto
        }],
        temperature: 0.7,
      })
    });

    if (!response.ok) {
      throw new Error('Falha na análise com IA');
    }

    const aiResponse = await response.json();
    const avaliacao = aiResponse?.choices?.[0]?.message?.content || 'Análise não disponível';

    // Extrair nota da avaliação (procurar por padrões como "Nota: 4" ou "4/5")
    const notaMatch = avaliacao.match(/nota[:\s]+(\d)/i) || avaliacao.match(/(\d)\/5/);
    const notaRespostas = notaMatch ? parseInt(notaMatch[1]) : 3;

    // Atualizar candidato com a avaliação
    await prisma.candidatos.update({
      where: { id: candidatoId },
      data: {
        avaliacao_ia: avaliacao,
        nota_respostas: Math.min(Math.max(notaRespostas, 1), 5), // Garantir que está entre 1 e 5
      },
    });

    return NextResponse.json({
      success: true,
      avaliacao,
      nota_respostas: notaRespostas,
    });

  } catch (error) {
    console.error('Error evaluating answers:', error);
    return NextResponse.json(
      { error: 'Erro ao avaliar respostas' },
      { status: 500 }
    );
  }
}
