
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { uploadFile } from '@/lib/s3';
import { randomBytes } from 'crypto';

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    const nome = formData.get('nome') as string;
    const email = formData.get('email') as string;
    const telefone = formData.get('telefone') as string;
    const data_nascimento = formData.get('data_nascimento') as string;
    const vaga_id = formData.get('vaga_id') as string;
    const curriculo = formData.get('curriculo') as File;
    const foto = formData.get('foto') as File | null;

    if (!nome || !email || !telefone || !data_nascimento || !vaga_id || !curriculo) {
      return NextResponse.json(
        { error: 'Todos os campos obrigatórios devem ser preenchidos' },
        { status: 400 }
      );
    }

    // Upload files to S3
    const curriculoBuffer = Buffer.from(await curriculo.arrayBuffer());
    const curriculo_url = await uploadFile(curriculoBuffer, curriculo.name);

    let foto_url = null;
    if (foto) {
      const fotoBuffer = Buffer.from(await foto.arrayBuffer());
      foto_url = await uploadFile(fotoBuffer, foto.name);
    }

    // Gerar token único para esta candidatura
    let token_resposta: string | null = null;
    let isUnique = false;
    while (!isUnique) {
      token_resposta = randomBytes(32).toString('hex');
      
      // Verificar se o token já existe em outra candidatura
      const existingToken = await prisma.candidatos.findUnique({
        where: { token_resposta },
      });
      
      if (!existingToken) {
        isUnique = true;
      }
    }

    // Create candidate record
    const candidato = await prisma.candidatos.create({
      data: {
        nome,
        email,
        telefone,
        data_nascimento: new Date(data_nascimento),
        foto_url,
        curriculo_url,
        vaga_id,
        perguntas: [], // Will be populated by AI analysis
        token_resposta, // Token único gerado automaticamente
      },
    });

    // Trigger AI analysis in background
    processAIAnalysis(candidato.id);

    return NextResponse.json({ 
      success: true, 
      candidato_id: candidato.id,
      message: 'Candidatura enviada com sucesso! Análise de IA iniciada.' 
    });

  } catch (error) {
    console.error('Error creating candidate:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const candidatos = await prisma.candidatos.findMany({
      include: {
        vaga: true,
      },
      orderBy: {
        criado_em: 'desc',
      },
    });

    return NextResponse.json(candidatos);
  } catch (error) {
    console.error('Error fetching candidates:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Background AI analysis function
async function processAIAnalysis(candidatoId: string) {
  try {
    console.log(`Starting AI analysis for candidate ${candidatoId}`);
    
    // This would be implemented in the AI analysis API route
    const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/ai-analysis`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ candidatoId }),
    });

    if (!response.ok) {
      console.error('AI analysis failed:', response.statusText);
    }
  } catch (error) {
    console.error('Error triggering AI analysis:', error);
  }
}
