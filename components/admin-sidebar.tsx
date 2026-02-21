
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  Plus,
  UserPlus,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  ClipboardList,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const menuItems = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
    adminOnly: false
  },
  {
    title: 'CRM',
    href: '/admin/crm',
    icon: ClipboardList,
    adminOnly: false
  },
  {
    title: 'Cadastrar Vaga',
    href: '/admin/vagas/criar',
    icon: Plus,
    adminOnly: false
  },
  {
    title: 'Painel de Candidatos',
    href: '/admin/candidatos',
    icon: Users,
    adminOnly: false
  },
  {
    title: 'Gerenciar Vagas',
    href: '/admin/vagas',
    icon: Briefcase,
    adminOnly: false
  },
  {
    title: 'Relatórios',
    href: '/admin/relatorios',
    icon: BarChart3,
    adminOnly: false
  },
  {
    title: 'Configurações',
    href: '/admin/configuracoes',
    icon: Settings,
    adminOnly: true
  }
];

interface AdminSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function AdminSidebar({ collapsed, onToggle }: AdminSidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession() || {};
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminRole = async () => {
      if (session?.user?.email) {
        try {
          const response = await fetch('/api/users/check-role');
          const data = await response.json();
          setIsAdmin(data.isAdmin);
        } catch (error) {
          console.error('Error checking admin role:', error);
        }
      }
    };

    checkAdminRole();
  }, [session]);

  const visibleMenuItems = menuItems.filter(
    (item) => !item.adminOnly || isAdmin
  );

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
  };

  return (
    <TooltipProvider delayDuration={0}>
      <aside 
        className={cn(
          "bg-white border-r border-gray-200 min-h-screen flex flex-col transition-all duration-300 ease-in-out relative",
          collapsed ? "w-20" : "w-64"
        )}
      >
        {/* Botão de Toggle */}
        <button
          onClick={onToggle}
          className="absolute -right-3 top-6 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50 transition-colors"
          aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4 text-gray-600" />
          ) : (
            <ChevronLeft className="h-4 w-4 text-gray-600" />
          )}
        </button>

        <nav className={cn("space-y-2 flex-1", collapsed ? "p-2" : "p-4")}>
          {visibleMenuItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            const linkContent = (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center rounded-lg transition-colors duration-200",
                  collapsed ? "justify-center p-3" : "space-x-3 px-4 py-3",
                  isActive
                    ? "bg-casa-blue-50 text-casa-blue-700 border border-casa-blue-200"
                    : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && <span className="font-medium">{item.title}</span>}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    {linkContent}
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-gray-900 text-white">
                    {item.title}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return linkContent;
          })}
        </nav>

        {/* Botão Sair - Bem visível no rodapé do sidebar */}
        <div className={cn("border-t border-gray-200", collapsed ? "p-2" : "p-4")}>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleSignOut}
                  variant="outline"
                  size="icon"
                  className="w-full h-12 text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700 hover:border-red-400"
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-gray-900 text-white">
                Sair do Sistema
              </TooltipContent>
            </Tooltip>
          ) : (
            <>
              <Button
                onClick={handleSignOut}
                variant="outline"
                className="w-full flex items-center justify-center space-x-2 text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700 hover:border-red-400"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-semibold">Sair do Sistema</span>
              </Button>
              
              {/* Informação sobre sessão */}
              <p className="text-xs text-gray-500 text-center mt-2">
                Sessão expira em 30 min
              </p>
            </>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
