
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session || !session.user?.email) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const candidatoId = searchParams.get('id');

    if (!candidatoId) {
      return NextResponse.json(
        { error: 'ID do candidato não fornecido' },
        { status: 400 }
      );
    }

    // Buscar candidato com todas as informações
    const candidato = await prisma.candidatos.findUnique({
      where: { id: candidatoId },
      include: {
        vaga: true,
      },
    });

    if (!candidato) {
      return NextResponse.json(
        { error: 'Candidato não encontrado' },
        { status: 404 }
      );
    }

    const formatDate = (date: Date | null | undefined) => {
      if (!date) return 'Não disponível';
      return new Date(date).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    };

    // Gerar HTML do relatório
    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Relatório do Candidato - ${candidato.nome}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            padding: 40px;
            max-width: 1000px;
            margin: 0 auto;
            background-color: #f5f5f5;
          }
          
          .container {
            background-color: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          
          .header {
            text-align: center;
            padding-bottom: 30px;
            border-bottom: 3px solid #2563eb;
            margin-bottom: 40px;
          }
          
          .header h1 {
            color: #1e40af;
            font-size: 28px;
            margin-bottom: 10px;
          }
          
          .header p {
            color: #6b7280;
            font-size: 14px;
          }
          
          .section {
            margin-bottom: 35px;
          }
          
          .section-title {
            background-color: #2563eb;
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 20px;
          }
          
          .info-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
            margin-bottom: 20px;
          }
          
          .info-item {
            padding: 15px;
            background-color: #f9fafb;
            border-radius: 6px;
            border-left: 4px solid #2563eb;
          }
          
          .info-label {
            font-size: 12px;
            color: #6b7280;
            text-transform: uppercase;
            font-weight: 600;
            margin-bottom: 5px;
          }
          
          .info-value {
            font-size: 16px;
            color: #111827;
            font-weight: 500;
          }
          
          .score-box {
            display: inline-block;
            background-color: #fef3c7;
            color: #92400e;
            padding: 8px 16px;
            border-radius: 6px;
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 15px;
          }
          
          .score-box.high {
            background-color: #d1fae5;
            color: #065f46;
          }
          
          .text-box {
            background-color: #f9fafb;
            padding: 20px;
            border-radius: 6px;
            border-left: 4px solid #10b981;
            margin-bottom: 15px;
          }
          
          .question-item {
            background-color: #eff6ff;
            padding: 15px;
            border-radius: 6px;
            margin-bottom: 15px;
            border-left: 4px solid #2563eb;
          }
          
          .question-number {
            color: #2563eb;
            font-weight: bold;
            margin-bottom: 8px;
          }
          
          .question-text {
            font-size: 15px;
            font-weight: 500;
            margin-bottom: 10px;
            color: #1e40af;
          }
          
          .answer-box {
            background-color: white;
            padding: 12px;
            border-radius: 4px;
            font-size: 14px;
            color: #374151;
            margin-top: 8px;
          }
          
          .no-answer {
            font-style: italic;
            color: #9ca3af;
          }
          
          .badge {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            margin-top: 8px;
          }
          
          .badge-success {
            background-color: #d1fae5;
            color: #065f46;
          }
          
          .badge-warning {
            background-color: #fef3c7;
            color: #92400e;
          }
          
          .footer {
            margin-top: 50px;
            padding-top: 30px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
          }
          
          @media print {
            body {
              padding: 20px;
              background-color: white;
            }
            
            .container {
              box-shadow: none;
              padding: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Relatório de Candidato</h1>
            <p>Documento gerado em ${formatDate(new Date())}</p>
          </div>

          <!-- Informações da Vaga -->
          <div class="section">
            <div class="section-title">📋 Informações da Vaga</div>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Título da Vaga</div>
                <div class="info-value">${candidato.vaga.titulo}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Status da Vaga</div>
                <div class="info-value">${candidato.vaga.status === 'ABERTA' ? '✅ Aberta' : '❌ Fechada'}</div>
              </div>
            </div>
            <div class="text-box">
              <div class="info-label" style="margin-bottom: 10px;">Requisitos Básicos</div>
              <div style="white-space: pre-wrap;">${candidato.vaga.requisitos_basicos}</div>
            </div>
            <div class="text-box">
              <div class="info-label" style="margin-bottom: 10px;">Diferenciais</div>
              <div style="white-space: pre-wrap;">${candidato.vaga.diferenciais}</div>
            </div>
          </div>

          <!-- Informações do Candidato -->
          <div class="section">
            <div class="section-title">👤 Informações do Candidato</div>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Nome Completo</div>
                <div class="info-value">${candidato.nome}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Email</div>
                <div class="info-value">${candidato.email}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Telefone</div>
                <div class="info-value">${candidato.telefone}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Data de Nascimento</div>
                <div class="info-value">${new Date(candidato.data_nascimento).toLocaleDateString('pt-BR')}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Data de Candidatura</div>
                <div class="info-value">${formatDate(candidato.criado_em)}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Status</div>
                <div class="info-value">
                  <span class="badge ${candidato.status === 'SELECIONADO_PARA_ENTREVISTA' ? 'badge-success' : 'badge-warning'}">
                    ${candidato.status === 'SELECIONADO_PARA_ENTREVISTA' ? '✅ Selecionado para Entrevista' : '⏳ Aguardando'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Avaliação do Currículo -->
          <div class="section">
            <div class="section-title">⭐ Avaliação do Currículo (IA)</div>
            <div class="score-box ${(candidato.nota || 0) >= 4 ? 'high' : ''}">
              Nota: ${candidato.nota || 0}/5
            </div>
            ${(candidato.nota || 0) >= 4 ? '<span class="badge badge-success">🏆 Candidato em Destaque</span>' : ''}
            <div class="text-box">
              <div class="info-label" style="margin-bottom: 10px;">Insight da IA</div>
              <div>${candidato.insight || 'Análise em andamento...'}</div>
            </div>
          </div>

          <!-- Perguntas e Respostas -->
          <div class="section">
            <div class="section-title">💬 Perguntas e Respostas</div>
            ${candidato.perguntas.map((pergunta, index) => `
              <div class="question-item">
                <div class="question-number">Pergunta ${index + 1}</div>
                <div class="question-text">${pergunta}</div>
                ${candidato.respostas[index] ? `
                  <div class="answer-box">
                    <strong>Resposta:</strong> ${candidato.respostas[index]}
                  </div>
                ` : `
                  <div class="answer-box no-answer">
                    Aguardando resposta do candidato
                  </div>
                `}
              </div>
            `).join('')}
            ${candidato.respondido_em ? `
              <div style="margin-top: 15px; color: #6b7280; font-size: 14px;">
                📅 Respondido em: ${formatDate(candidato.respondido_em)}
              </div>
            ` : ''}
          </div>

          <!-- Avaliação das Respostas -->
          ${candidato.avaliacao_ia ? `
            <div class="section">
              <div class="section-title">🎯 Avaliação das Respostas (IA)</div>
              <div class="score-box ${(candidato.nota_respostas || 0) >= 4 ? 'high' : ''}">
                Nota: ${candidato.nota_respostas || 0}/5
              </div>
              <div class="text-box">
                <div class="info-label" style="margin-bottom: 10px;">Avaliação Completa</div>
                <div style="white-space: pre-wrap;">${candidato.avaliacao_ia}</div>
              </div>
            </div>
          ` : ''}

          <!-- Parecer da Entrevista Presencial -->
          ${candidato.parecer_entrevista ? `
            <div class="section">
              <div class="section-title">📝 Parecer da Entrevista Presencial</div>
              ${candidato.entrevista_realizada_em ? `
                <div style="margin-bottom: 15px; color: #6b7280; font-size: 14px;">
                  📅 Entrevista realizada em: ${formatDate(candidato.entrevista_realizada_em)}
                </div>
              ` : ''}
              <div class="text-box" style="border-left-color: #10b981;">
                <div style="white-space: pre-wrap;">${candidato.parecer_entrevista}</div>
              </div>
            </div>
          ` : `
            <div class="section">
              <div class="section-title">📝 Parecer da Entrevista Presencial</div>
              <div class="text-box">
                <div class="no-answer">Entrevista presencial ainda não realizada</div>
              </div>
            </div>
          `}

          <div class="footer">
            <p><strong>Sistema de Recrutamento Inteligente com IA</strong></p>
            <p>Este documento foi gerado automaticamente pelo sistema</p>
          </div>
        </div>
      </body>
      </html>
    `;

    console.log('✅ Relatório gerado com sucesso:', {
      candidatoId,
      candidatoNome: candidato.nome,
      timestamp: new Date().toISOString(),
    });

    // Retornar HTML para visualização/impressão
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  } catch (error) {
    console.error('❌ Erro ao gerar relatório:', error);
    return NextResponse.json(
      { error: 'Erro ao gerar relatório' },
      { status: 500 }
    );
  }
}
