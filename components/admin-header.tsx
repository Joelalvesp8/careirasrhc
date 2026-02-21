
'use client';

import { signOut, useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarInitial } from '@/components/ui/avatar';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Building2, LogOut, Settings, User } from 'lucide-react';
import Link from 'next/link';

export function AdminHeader() {
  const { data: session } = useSession() || {};

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <Link href="/admin" className="flex items-center space-x-2">
          <Building2 className="h-8 w-8 text-casa-blue" />
          <div>
            <h1 className="text-xl font-bold text-casa-blue">
              Recrutamento <span className="text-casa-orange">Rede Casa</span>
            </h1>
            <p className="text-sm text-gray-500">Painel Administrativo</p>
          </div>
        </Link>

        <div className="flex items-center space-x-4">
          <Link href="/" target="_blank">
            <Button variant="outline" size="sm">
              Ver Site
            </Button>
          </Link>

          {/* Botão Sair bem visível */}
          <Button
            onClick={handleSignOut}
            variant="outline"
            size="sm"
            className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700 hover:border-red-400"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>
                    {session?.user?.name?.charAt(0) || session?.user?.email?.charAt(0) || 'A'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <div className="flex items-center justify-start gap-2 p-2">
                <div className="flex flex-col space-y-1 leading-none">
                  <p className="font-medium text-sm">{session?.user?.name || 'Administrador'}</p>
                  <p className="text-xs text-gray-500">{session?.user?.email}</p>
                  <p className="text-xs text-amber-600 font-medium mt-1">⏱️ Sessão: 30 min</p>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                <span>Perfil</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Configurações</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-red-600 font-semibold">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sair do Sistema</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
