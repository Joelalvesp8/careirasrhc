import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET - Listar todas as configurações
export async function GET() {
  try {
    const [funcoes, setores, motivos] = await Promise.all([
      prisma.configFuncao.findMany({ where: { ativo: true }, orderBy: { nome: 'asc' } }),
      prisma.configSetor.findMany({ where: { ativo: true }, orderBy: { nome: 'asc' } }),
      prisma.configMotivo.findMany({ where: { ativo: true }, orderBy: { nome: 'asc' } })
    ]);

    return NextResponse.json({ funcoes, setores, motivos });
  } catch (error) {
    console.error('Erro ao buscar configurações:', error);
    return NextResponse.json({ error: 'Erro ao buscar configurações' }, { status: 500 });
  }
}

// POST - Criar nova configuração
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { tipo, nome } = data;

    if (!tipo || !nome) {
      return NextResponse.json({ error: 'Tipo e nome são obrigatórios' }, { status: 400 });
    }

    let result;

    switch (tipo) {
      case 'funcao':
        result = await prisma.configFuncao.create({ data: { nome } });
        break;
      case 'setor':
        result = await prisma.configSetor.create({ data: { nome } });
        break;
      case 'motivo':
        result = await prisma.configMotivo.create({ data: { nome } });
        break;
      default:
        return NextResponse.json({ error: 'Tipo inválido' }, { status: 400 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Erro ao criar configuração:', error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Este item já existe' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Erro ao criar configuração' }, { status: 500 });
  }
}

// DELETE - Remover configuração
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo');
    const id = searchParams.get('id');

    if (!tipo || !id) {
      return NextResponse.json({ error: 'Tipo e ID são obrigatórios' }, { status: 400 });
    }

    switch (tipo) {
      case 'funcao':
        await prisma.configFuncao.delete({ where: { id } });
        break;
      case 'setor':
        await prisma.configSetor.delete({ where: { id } });
        break;
      case 'motivo':
        await prisma.configMotivo.delete({ where: { id } });
        break;
      default:
        return NextResponse.json({ error: 'Tipo inválido' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao remover configuração:', error);
    return NextResponse.json({ error: 'Erro ao remover configuração' }, { status: 500 });
  }
}
