
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Save, CheckCircle, Briefcase, FileText, Star } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

export function CreateJobForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    titulo: '',
    requisitos_basicos: '',
    diferenciais: '',
    status: 'ABERTA' as 'ABERTA' | 'FECHADA'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value: 'ABERTA' | 'FECHADA') => {
    setFormData(prev => ({ ...prev, status: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.titulo || !formData.requisitos_basicos || !formData.diferenciais) {
      toast.error('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/vagas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsSuccess(true);
        toast.success('Vaga criada com sucesso!');
        
        setTimeout(() => {
          router.push('/admin');
        }, 2000);
      } else {
        const error = await response.text();
        toast.error(`Erro ao criar vaga: ${error}`);
      }
    } catch (error) {
      toast.error('Erro ao criar vaga');
      console.error('Error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-12"
      >
        <div className="max-w-md mx-auto">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="mx-auto mb-6 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center"
          >
            <CheckCircle className="w-8 h-8 text-green-600" />
          </motion.div>
          
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-2xl font-semibold text-gray-900 mb-4"
          >
            Vaga Criada com Sucesso!
          </motion.h3>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-gray-600 mb-6"
          >
            A vaga foi publicada e já está disponível para candidaturas.
          </motion.p>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="titulo" className="flex items-center text-sm font-medium">
          <Briefcase className="h-4 w-4 mr-2 text-blue-500" />
          Título da Vaga *
        </Label>
        <Input
          id="titulo"
          name="titulo"
          type="text"
          value={formData.titulo}
          onChange={handleInputChange}
          placeholder="Ex: Desenvolvedor Frontend React"
          className="pl-10"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="requisitos_basicos" className="flex items-center text-sm font-medium">
          <FileText className="h-4 w-4 mr-2 text-blue-500" />
          Requisitos Básicos *
        </Label>
        <Textarea
          id="requisitos_basicos"
          name="requisitos_basicos"
          value={formData.requisitos_basicos}
          onChange={handleInputChange}
          placeholder={`• Experiência com React.js e TypeScript
• Conhecimento em HTML5, CSS3 e JavaScript ES6+
• Familiaridade com ferramentas de versionamento (Git)
• Experiência com APIs REST`}
          className="min-h-[120px] pl-10"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="diferenciais" className="flex items-center text-sm font-medium">
          <Star className="h-4 w-4 mr-2 text-amber-500" />
          Diferenciais *
        </Label>
        <Textarea
          id="diferenciais"
          name="diferenciais"
          value={formData.diferenciais}
          onChange={handleInputChange}
          placeholder={`• Experiência com Next.js
• Conhecimento em Tailwind CSS
• Experiência com testes automatizados
• Familiaridade com metodologias ágeis`}
          className="min-h-[120px] pl-10"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="status" className="text-sm font-medium">
          Status da Vaga
        </Label>
        <Select value={formData.status} onValueChange={handleSelectChange}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione o status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ABERTA">Aberta</SelectItem>
            <SelectItem value="FECHADA">Fechada</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-casa-blue-50 border border-casa-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <Briefcase className="h-5 w-5 text-casa-blue mt-0.5" />
          <div>
            <p className="text-blue-800 font-medium text-sm">Processamento Inteligente</p>
            <p className="text-casa-blue-700 text-sm">
              Os candidatos que se aplicarem a esta vaga terão seus currículos analisados 
              automaticamente pela nossa IA, que gerará notas, insights e perguntas de entrevista personalizadas.
            </p>
          </div>
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full bg-casa-blue hover:bg-casa-blue-700"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Criando vaga...
          </>
        ) : (
          <>
            <Save className="mr-2 h-4 w-4" />
            Criar Vaga
          </>
        )}
      </Button>
    </form>
  );
}
