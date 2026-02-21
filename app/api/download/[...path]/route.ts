
import { NextRequest, NextResponse } from 'next/server';
import { downloadFile } from '@/lib/s3';

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }) {
  try {
    const path = params.path?.join('/');
    
    if (!path) {
      return NextResponse.json(
        { error: 'File path is required' },
        { status: 400 }
      );
    }

    const signedUrl = await downloadFile(path);
    
    // Redirect to the signed URL
    return NextResponse.redirect(signedUrl);

  } catch (error) {
    console.error('Error downloading file:', error);
    return NextResponse.json(
      { error: 'Erro ao baixar arquivo' },
      { status: 500 }
    );
  }
}
