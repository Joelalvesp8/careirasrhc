'use client';

import { useState, useEffect } from 'react';
import { AdminSidebar } from '@/components/admin-sidebar';
import { AdminHeader } from '@/components/admin-header';
import { cn } from '@/lib/utils';

const SIDEBAR_STATE_KEY = 'admin-sidebar-collapsed';

export function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Carregar estado do localStorage após montar
  useEffect(() => {
    const savedState = localStorage.getItem(SIDEBAR_STATE_KEY);
    if (savedState !== null) {
      setSidebarCollapsed(savedState === 'true');
    }
    setMounted(true);
  }, []);

  // Salvar estado no localStorage
  const handleToggleSidebar = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem(SIDEBAR_STATE_KEY, String(newState));
  };

  // Evitar flash de conteúdo enquanto carrega o estado
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminHeader />
        <div className="flex">
          <aside className="w-64 bg-white border-r border-gray-200 min-h-screen" />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />
      <div className="flex">
        <AdminSidebar collapsed={sidebarCollapsed} onToggle={handleToggleSidebar} />
        <main className={cn(
          "flex-1 p-6 transition-all duration-300 ease-in-out"
        )}>
          {children}
        </main>
      </div>
    </div>
  );
}
