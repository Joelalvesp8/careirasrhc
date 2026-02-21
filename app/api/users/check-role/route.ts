
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - Check if user is admin
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ isAdmin: false }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    return NextResponse.json({ isAdmin: user?.role === 'ADMIN' });
  } catch (error) {
    console.error('Error checking user role:', error);
    return NextResponse.json({ isAdmin: false }, { status: 500 });
  }
}
