
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, Loader2, CheckCircle, AlertCircle, User, Mail, Phone, Calendar, Image, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

interface ApplicationFormProps {
  vagaId: string;
}

export function ApplicationForm({ vagaId }: ApplicationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    data_nascimento: '',
    foto: null as File | null,
    curriculo: null as File | null,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, files } = e.target;
    
    if (files) {
      setFormData(prev => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nome || !formData.email || !formData.telefone || !formData.data_nascimento || !formData.curriculo) {
      toast.error('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = new FormData();
      submitData.append('nome', formData.nome);
      submitData.append('email', formData.email);
      submitData.append('telefone', formData.telefone);
      submitData.append('data_nascimento', formData.data_nascimento);
      submitData.append('vaga_id', vagaId);
      submitData.append('curriculo', formData.curriculo);
      if (formData.foto) {
        submitData.append('foto', formData.foto);
      }

      const response = await fetch('/api/candidatos', {
        method: 'POST',
        body: submitData,
      });

      if (response.ok) {
        setIsSuccess(true);
        setIsAnalyzing(true);
        toast.success('Candidatura enviada com sucesso!');
        
        // Simulate AI analysis time
        setTimeout(() => {
          setIsAnalyzing(false);
          toast.success('Análise de currículo concluída!');
        }, 5000);
      } else {
        const error = await response.text();
        toast.error(`Erro ao enviar candidatura: ${error}`);
      }
    } catch (error) {
      toast.error('Erro ao enviar candidatura');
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
            Candidatura Enviada!
          </motion.h3>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-gray-600 mb-6"
          >
            Sua candidatura foi recebida e está sendo processada pela nossa IA.
          </motion.p>

          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-casa-blue-50 border border-casa-blue-200 rounded-lg p-4 mb-4"
              >
                <div className="flex items-center justify-center space-x-2">
                  <Loader2 className="w-5 h-5 animate-spin text-casa-blue" />
                  <span className="text-casa-blue-700 font-medium">
                    Analisando currículo com IA...
                  </span>
                </div>
                <p className="text-casa-blue text-sm mt-2">
                  Estamos comparando seu perfil com os requisitos da vaga
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-sm text-gray-500"
          >
            Você receberá um retorno em breve sobre sua candidatura.
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="nome" className="flex items-center text-sm font-medium">
            <User className="h-4 w-4 mr-2 text-blue-500" />
            Nome Completo *
          </Label>
          <Input
            id="nome"
            name="nome"
            type="text"
            value={formData.nome}
            onChange={handleInputChange}
            placeholder="Digite seu nome completo"
            className="pl-10"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="flex items-center text-sm font-medium">
            <Mail className="h-4 w-4 mr-2 text-blue-500" />
            Email *
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="seu.email@example.com"
            className="pl-10"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="telefone" className="flex items-center text-sm font-medium">
            <Phone className="h-4 w-4 mr-2 text-blue-500" />
            Telefone *
          </Label>
          <Input
            id="telefone"
            name="telefone"
            type="tel"
            value={formData.telefone}
            onChange={handleInputChange}
            placeholder="(11) 99999-9999"
            className="pl-10"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="data_nascimento" className="flex items-center text-sm font-medium">
            <Calendar className="h-4 w-4 mr-2 text-blue-500" />
            Data de Nascimento *
          </Label>
          <Input
            id="data_nascimento"
            name="data_nascimento"
            type="date"
            value={formData.data_nascimento}
            onChange={handleInputChange}
            className="pl-10"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="foto" className="flex items-center text-sm font-medium">
            <Image className="h-4 w-4 mr-2 text-blue-500" />
            Foto (opcional)
          </Label>
          <Card className="border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors">
            <CardContent className="p-4">
              <Input
                id="foto"
                name="foto"
                type="file"
                accept="image/*"
                onChange={handleInputChange}
                className="hidden"
              />
              <Label
                htmlFor="foto"
                className="cursor-pointer flex flex-col items-center space-y-2 text-gray-600 hover:text-casa-blue"
              >
                <Upload className="h-8 w-8" />
                <span className="text-sm">
                  {formData.foto ? formData.foto.name : 'Clique para escolher uma foto'}
                </span>
              </Label>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-2">
          <Label htmlFor="curriculo" className="flex items-center text-sm font-medium">
            <FileText className="h-4 w-4 mr-2 text-red-500" />
            Currículo (PDF) *
          </Label>
          <Card className="border-2 border-dashed border-gray-300 hover:border-red-400 transition-colors">
            <CardContent className="p-4">
              <Input
                id="curriculo"
                name="curriculo"
                type="file"
                accept=".pdf"
                onChange={handleInputChange}
                className="hidden"
                required
              />
              <Label
                htmlFor="curriculo"
                className="cursor-pointer flex flex-col items-center space-y-2 text-gray-600 hover:text-red-600"
              >
                <Upload className="h-8 w-8" />
                <span className="text-sm">
                  {formData.curriculo ? formData.curriculo.name : 'Clique para escolher seu currículo'}
                </span>
              </Label>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <p className="text-yellow-800 font-medium text-sm">Processamento por IA</p>
            <p className="text-yellow-700 text-sm">
              Seu currículo será analisado automaticamente por nossa inteligência artificial para 
              avaliar compatibilidade com a vaga e gerar perguntas personalizadas para entrevista.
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
            Enviando candidatura...
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
            Enviar Candidatura
          </>
        )}
      </Button>
    </form>
  );
}
