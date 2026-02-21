
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Building2, User } from 'lucide-react';
import { useSession } from 'next-auth/react';

export function Header() {
  const { data: session } = useSession() || {};

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Building2 className="h-8 w-8 text-casa-blue" />
            <span className="text-xl font-bold text-casa-blue">
              Recrutamento <span className="text-casa-orange">Rede Casa</span>
            </span>
          </Link>

          <div className="flex items-center space-x-4">
            {session?.user ? (
              <Link href="/admin">
                <Button variant="outline" className="border-casa-blue text-casa-blue hover:bg-casa-blue hover:text-white">
                  <User className="h-4 w-4 mr-2" />
                  Painel Admin
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button variant="outline" className="border-casa-blue text-casa-blue hover:bg-casa-blue hover:text-white">
                  <User className="h-4 w-4 mr-2" />
                  Login
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
