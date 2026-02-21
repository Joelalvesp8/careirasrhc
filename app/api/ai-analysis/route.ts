
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { downloadFile } from '@/lib/s3';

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

    // Fetch candidate and job data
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

    // Extract text from PDF using LLM API
    const curriculoBuffer = await fetch(await downloadFile(candidato.curriculo_url));
    const curriculoArrayBuffer = await curriculoBuffer.arrayBuffer();
    const base64String = Buffer.from(curriculoArrayBuffer).toString('base64');

    // Call LLM API for text extraction
    const extractionResponse = await fetch('https://apps.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        messages: [{
          role: "user",
          content: [{
            type: "file",
            file: {
              filename: "curriculo.pdf",
              file_data: `data:application/pdf;base64,${base64String}`
            }
          }, {
            type: "text",
            text: "Extraia todo o texto deste currículo. Retorne apenas o texto extraído, sem formatação adicional."
          }]
        }],
        max_tokens: 3000,
      }),
    });

    const extractionData = await extractionResponse.json();
    const curriculoTexto = extractionData.choices?.[0]?.message?.content || '';

    if (!curriculoTexto) {
      throw new Error('Failed to extract text from PDF');
    }

    // AI Analysis with job requirements
    const analysisPrompt = `Você é um recrutador especialista em triagem de currículos. Receba o texto de um currículo e os requisitos e diferenciais da vaga. Compare o conteúdo e atribua uma nota de 1 a 5 de acordo com a aderência do candidato. Gere um insight breve (máx. 300 caracteres) destacando pontos fortes e eventuais lacunas. Crie 3 perguntas curtas e diretas de entrevista que explorem a experiência do candidato e esclareçam pontos relevantes. Retorne em JSON: { "nota": 1–5, "insight": "texto breve", "perguntas": ["...", "...", "..."] }.

VAGA: ${candidato.vaga?.titulo}

REQUISITOS BÁSICOS:
${candidato.vaga?.requisitos_basicos}

DIFERENCIAIS:
${candidato.vaga?.diferenciais}

TEXTO DO CURRÍCULO:
${curriculoTexto}`;

    const analysisResponse = await fetch('https://apps.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        messages: [{
          role: "user",
          content: analysisPrompt
        }],
        response_format: { type: "json_object" },
        max_tokens: 1500,
      }),
    });

    const analysisData = await analysisResponse.json();
    const analysisResult = JSON.parse(analysisData.choices?.[0]?.message?.content || '{}');

    // Update candidate with AI results
    const updatedCandidato = await prisma.candidatos.update({
      where: { id: candidatoId },
      data: {
        nota: analysisResult.nota || 1,
        insight: analysisResult.insight || 'Análise não disponível',
        perguntas: analysisResult.perguntas || [],
        status: analysisResult.nota >= 4 ? 'SELECIONADO_PARA_ENTREVISTA' : 'AGUARDANDO',
      },
    });

    return NextResponse.json({
      success: true,
      candidato: updatedCandidato,
      analysisResult
    });

  } catch (error) {
    console.error('Error in AI analysis:', error);
    return NextResponse.json(
      { error: 'Erro na análise de IA' },
      { status: 500 }
    );
  }
}
