import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Buscar todas as solicitações com histórico
    const solicitacoes = await prisma.solicitacaoVaga.findMany({
      include: {
        historico: {
          orderBy: { criado_em: 'asc' }
        }
      }
    });

    // 1. Contagem por status
    const porStatus = {
      SOLICITADA: 0,
      AUTORIZADA: 0,
      EM_TRATATIVA: 0,
      APROVADA: 0,
      ENVIADA_DP: 0,
      ENVIADO_SESMT: 0,
      CANCELADA: 0
    };

    solicitacoes.forEach(s => {
      if (porStatus[s.status as keyof typeof porStatus] !== undefined) {
        porStatus[s.status as keyof typeof porStatus]++;
      }
    });

    // 2. Motivos de abertura (do campo motivo)
    const motivosAbertura: Record<string, number> = {};
    solicitacoes.forEach(s => {
      const motivo = s.motivo.substring(0, 50); // Limitar tamanho
      motivosAbertura[motivo] = (motivosAbertura[motivo] || 0) + 1;
    });

    // 3. Tempo médio de conclusão (criado_em até concluido_em)
    const concluidas = solicitacoes.filter(s => s.concluido_em);
    let tempoMedioConclusao = 0;
    if (concluidas.length > 0) {
      const totalDias = concluidas.reduce((acc, s) => {
        const inicio = new Date(s.criado_em).getTime();
        const fim = new Date(s.concluido_em!).getTime();
        return acc + (fim - inicio) / (1000 * 60 * 60 * 24);
      }, 0);
      tempoMedioConclusao = Math.round(totalDias / concluidas.length);
    }

    // 4. Tempo médio em cada status
    const temposPorStatus: Record<string, { total: number; count: number }> = {
      SOLICITADA: { total: 0, count: 0 },
      AUTORIZADA: { total: 0, count: 0 },
      EM_TRATATIVA: { total: 0, count: 0 },
      APROVADA: { total: 0, count: 0 },
      ENVIADA_DP: { total: 0, count: 0 },
    };

    solicitacoes.forEach(s => {
      const historico = s.historico;
      for (let i = 0; i < historico.length - 1; i++) {
        const statusAtual = historico[i].status_novo;
        const dataInicio = new Date(historico[i].criado_em).getTime();
        const dataFim = new Date(historico[i + 1].criado_em).getTime();
        const diasNoStatus = (dataFim - dataInicio) / (1000 * 60 * 60 * 24);
        
        if (temposPorStatus[statusAtual]) {
          temposPorStatus[statusAtual].total += diasNoStatus;
          temposPorStatus[statusAtual].count++;
        }
      }
    });

    const tempoMedioPorStatus: Record<string, number> = {};
    Object.entries(temposPorStatus).forEach(([status, dados]) => {
      tempoMedioPorStatus[status] = dados.count > 0 
        ? Math.round((dados.total / dados.count) * 10) / 10 
        : 0;
    });

    // 5. Produção por usuário (quantas solicitações cada usuário moveu)
    const producaoPorUsuario: Record<string, { nome: string; acoes: number; solicitacoesCriadas: number }> = {};
    
    solicitacoes.forEach(s => {
      // Contar criações
      if (s.criado_por_nome) {
        if (!producaoPorUsuario[s.criado_por_nome]) {
          producaoPorUsuario[s.criado_por_nome] = { nome: s.criado_por_nome, acoes: 0, solicitacoesCriadas: 0 };
        }
        producaoPorUsuario[s.criado_por_nome].solicitacoesCriadas++;
      }
      
      // Contar ações no histórico
      s.historico.forEach(h => {
        if (h.usuario_nome) {
          if (!producaoPorUsuario[h.usuario_nome]) {
            producaoPorUsuario[h.usuario_nome] = { nome: h.usuario_nome, acoes: 0, solicitacoesCriadas: 0 };
          }
          producaoPorUsuario[h.usuario_nome].acoes++;
        }
      });
    });

    // 6. Por unidade
    const porUnidade: Record<string, number> = {};
    solicitacoes.forEach(s => {
      porUnidade[s.unidade_origem] = (porUnidade[s.unidade_origem] || 0) + 1;
    });

    // 7. Por tipo de contrato
    const porTipoContrato: Record<string, number> = {};
    solicitacoes.forEach(s => {
      porTipoContrato[s.tipo_contrato] = (porTipoContrato[s.tipo_contrato] || 0) + 1;
    });

    // 8. Solicitações dos últimos 30 dias
    const trintaDiasAtras = new Date();
    trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);
    const ultimos30Dias = solicitacoes.filter(s => new Date(s.criado_em) >= trintaDiasAtras).length;

    // 9. Taxa de conclusão
    const taxaConclusao = solicitacoes.length > 0 
      ? Math.round((concluidas.length / solicitacoes.length) * 100) 
      : 0;

    // 10. Funções mais solicitadas
    const funcoesMaisSolicitadas: Record<string, number> = {};
    solicitacoes.forEach(s => {
      funcoesMaisSolicitadas[s.funcao] = (funcoesMaisSolicitadas[s.funcao] || 0) + 1;
    });

    return NextResponse.json({
      totais: {
        total: solicitacoes.length,
        emAndamento: solicitacoes.length - concluidas.length - porStatus.CANCELADA,
        concluidas: concluidas.length,
        canceladas: porStatus.CANCELADA,
        ultimos30Dias,
        taxaConclusao
      },
      porStatus,
      tempoMedioConclusao,
      tempoMedioPorStatus,
      producaoPorUsuario: Object.values(producaoPorUsuario).sort((a, b) => b.acoes - a.acoes),
      porUnidade,
      porTipoContrato,
      funcoesMaisSolicitadas: Object.entries(funcoesMaisSolicitadas)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
    });
  } catch (error) {
    console.error('Erro ao buscar indicadores:', error);
    return NextResponse.json({ error: 'Erro ao buscar indicadores' }, { status: 500 });
  }
}
