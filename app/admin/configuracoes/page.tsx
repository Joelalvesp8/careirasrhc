
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Plus, Trash2, User, Shield, Briefcase, Building, FileText } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface User {
  id: string;
  name: string | null;
  email: string;
  role: 'ADMIN' | 'ADMINISTRATIVO';
  criado_em: string;
}

interface ConfigItem {
  id: string;
  nome: string;
  criado_em: string;
}

// Component moved outside to prevent re-creation on each render
const ConfigSection = ({ 
  title, 
  icon: Icon, 
  items, 
  novoItem, 
  setNovoItem, 
  tipo,
  onAdd,
  onDelete
}: { 
  title: string; 
  icon: any; 
  items: ConfigItem[]; 
  novoItem: string; 
  setNovoItem: (v: string) => void; 
  tipo: string;
  onAdd: (tipo: string, nome: string, setNome: (v: string) => void) => void;
  onDelete: (tipo: string, id: string) => void;
}) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-lg">
        <Icon className="h-5 w-5 text-casa-blue" />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="flex gap-2">
        <Input
          value={novoItem}
          onChange={(e) => setNovoItem(e.target.value)}
          placeholder={`Adicionar ${title.toLowerCase()}`}
          onKeyDown={(e) => e.key === 'Enter' && onAdd(tipo, novoItem, setNovoItem)}
        />
        <Button onClick={() => onAdd(tipo, novoItem, setNovoItem)} size="icon" className="bg-casa-blue hover:bg-casa-blue-700">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {items.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">Nenhum item cadastrado</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
              <span className="text-sm">{item.nome}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(tipo, item.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        )}
      </div>
    </CardContent>
  </Card>
);

export default function ConfiguracoesPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  // Configurações CRM
  const [funcoes, setFuncoes] = useState<ConfigItem[]>([]);
  const [setores, setSetores] = useState<ConfigItem[]>([]);
  const [motivos, setMotivos] = useState<ConfigItem[]>([]);
  const [novaFuncao, setNovaFuncao] = useState('');
  const [novoSetor, setNovoSetor] = useState('');
  const [novoMotivo, setNovoMotivo] = useState('');
  const [deletingConfig, setDeletingConfig] = useState<{ tipo: string; id: string } | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && session?.user?.email) {
      checkAdminAccess();
    }
  }, [status, session, router]);

  const checkAdminAccess = async () => {
    try {
      const response = await fetch('/api/users/check-role');
      const data = await response.json();
      
      if (!data.isAdmin) {
        toast.error('Acesso negado! Apenas administradores podem acessar esta página.');
        router.push('/admin');
        return;
      }
      
      fetchUsers();
      fetchConfigs();
    } catch (error) {
      console.error('Error checking admin access:', error);
      toast.error('Erro ao verificar permissões');
      router.push('/admin');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      } else {
        toast.error('Erro ao carregar usuários');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  const fetchConfigs = async () => {
    try {
      const response = await fetch('/api/config');
      if (response.ok) {
        const data = await response.json();
        setFuncoes(data.funcoes || []);
        setSetores(data.setores || []);
        setMotivos(data.motivos || []);
      }
    } catch (error) {
      console.error('Error fetching configs:', error);
    }
  };

  const handleAddConfig = async (tipo: string, nome: string, setNome: (v: string) => void) => {
    if (!nome.trim()) {
      toast.error('Digite um nome');
      return;
    }

    try {
      const response = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo, nome: nome.trim() })
      });

      if (response.ok) {
        toast.success('Item adicionado com sucesso!');
        setNome('');
        fetchConfigs();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Erro ao adicionar');
      }
    } catch (error) {
      toast.error('Erro ao adicionar');
    }
  };

  const handleDeleteConfig = async () => {
    if (!deletingConfig) return;

    try {
      const response = await fetch(`/api/config?tipo=${deletingConfig.tipo}&id=${deletingConfig.id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        toast.success('Item removido com sucesso!');
        fetchConfigs();
      } else {
        toast.error('Erro ao remover');
      }
    } catch (error) {
      toast.error('Erro ao remover');
    } finally {
      setDeletingConfig(null);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Preencha todos os campos');
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Usuário criado com sucesso!');
        setFormData({ name: '', email: '', password: '' });
        fetchUsers();
      } else {
        toast.error(data.error || 'Erro ao criar usuário');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error('Erro ao criar usuário');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Usuário excluído com sucesso!');
        fetchUsers();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Erro ao excluir usuário');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Erro ao excluir usuário');
    } finally {
      setDeletingUserId(null);
    }
  };

  const handleSetDeletingConfig = (tipo: string, id: string) => {
    setDeletingConfig({ tipo, id });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-casa-blue" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600 mt-2">
          Gerencie usuários e configurações do sistema
        </p>
      </div>

      <Tabs defaultValue="usuarios" className="space-y-6">
        <TabsList>
          <TabsTrigger value="usuarios" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Usuários
          </TabsTrigger>
          <TabsTrigger value="crm" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            CRM
          </TabsTrigger>
        </TabsList>

        <TabsContent value="usuarios">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form para criar novo usuário */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Novo Usuário
                </CardTitle>
                <CardDescription>
                  Adicione um novo usuário administrativo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ex: João Silva"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Ex: joao@empresa.com"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="password">Senha</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Mínimo 6 caracteres"
                      minLength={6}
                      required
                    />
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs text-blue-800">
                      ℹ️ Novos usuários terão perfil <strong>Administrativo</strong> (todas as funções exceto gerenciar usuários)
                    </p>
                  </div>

                  <Button
                    type="submit"
                    disabled={isCreating}
                    className="w-full bg-casa-blue hover:bg-casa-blue-700"
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Criando...
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Criar Usuário
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Lista de usuários */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Usuários Administrativos
                </CardTitle>
                <CardDescription>
                  Lista de todos os usuários com acesso ao painel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>E-mail</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Criado em</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge
                            variant={user.role === 'ADMIN' ? 'default' : 'secondary'}
                            className={
                              user.role === 'ADMIN'
                                ? 'bg-casa-blue hover:bg-casa-blue-700'
                                : ''
                            }
                          >
                            {user.role === 'ADMIN' ? (
                              <>
                                <Shield className="mr-1 h-3 w-3" />
                                Admin
                              </>
                            ) : (
                              'Administrativo'
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(user.criado_em).toLocaleDateString('pt-BR')}
                        </TableCell>
                        <TableCell className="text-right">
                          {user.role !== 'ADMIN' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeletingUserId(user.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="crm">
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                ℹ️ Configure aqui as opções que aparecerão nos campos do formulário de abertura de vaga no CRM.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ConfigSection
                title="Funções"
                icon={Briefcase}
                items={funcoes}
                novoItem={novaFuncao}
                setNovoItem={setNovaFuncao}
                tipo="funcao"
                onAdd={handleAddConfig}
                onDelete={handleSetDeletingConfig}
              />
              <ConfigSection
                title="Setores"
                icon={Building}
                items={setores}
                novoItem={novoSetor}
                setNovoItem={setNovoSetor}
                tipo="setor"
                onAdd={handleAddConfig}
                onDelete={handleSetDeletingConfig}
              />
              <ConfigSection
                title="Motivos de Abertura"
                icon={FileText}
                items={motivos}
                novoItem={novoMotivo}
                setNovoItem={setNovoMotivo}
                tipo="motivo"
                onAdd={handleAddConfig}
                onDelete={handleSetDeletingConfig}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog de confirmação de exclusão de usuário */}
      <AlertDialog open={!!deletingUserId} onOpenChange={() => setDeletingUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingUserId && handleDeleteUser(deletingUserId)}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog de confirmação de exclusão de configuração */}
      <AlertDialog open={!!deletingConfig} onOpenChange={() => setDeletingConfig(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfig}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
