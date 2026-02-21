
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Send, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ResponderPage() {
  const params = useParams();
  const router = useRouter();
  const token = params?.token as string;
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [candidato, setCandidato] = useState<any>(null);
  const [perguntas, setPerguntas] = useState<string[]>([]);
  const [respostas, setRespostas] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (token) {
      loadCandidateData();
    }
  }, [token]);

  const loadCandidateData = async () => {
    try {
      const response = await fetch(`/api/responder?token=${token}`);
      
      if (!response.ok) {
        toast.error('Link inválido ou expirado');
        return;
      }

      const data = await response.json();
      
      if (data.jaRespondido) {
        setSubmitted(true);
        toast.info('Você já respondeu estas perguntas');
      }
      
      setCandidato(data.candidato);
      setPerguntas(data.perguntas || []);
      setRespostas(new Array(data.perguntas?.length || 0).fill(''));
    } catch (error) {
      toast.error('Erro ao carregar as perguntas');
    } finally {
      setLoading(false);
    }
  };

  const handleRespostaChange = (index: number, value: string) => {
    const newRespostas = [...respostas];
    newRespostas[index] = value;
    setRespostas(newRespostas);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar se todas as perguntas foram respondidas
    if (respostas.some(r => !r.trim())) {
      toast.error('Por favor, responda todas as perguntas');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/responder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          respostas,
        }),
      });

      if (response.ok) {
        toast.success('Respostas enviadas com sucesso!');
        setSubmitted(true);
      } else {
        const error = await response.json();
        toast.error(error.message || 'Erro ao enviar respostas');
      }
    } catch (error) {
      toast.error('Erro ao enviar respostas');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#001A72] to-[#E87722]">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#001A72] to-[#E87722] p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl">Respostas Enviadas!</CardTitle>
            <CardDescription>
              Suas respostas foram recebidas com sucesso. Entraremos em contato em breve.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!candidato) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#001A72] to-[#E87722] p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-red-500">
              Link Inválido
            </CardTitle>
            <CardDescription className="text-center">
              Este link não é válido ou já expirou.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#001A72] to-[#E87722] p-4 py-12">
      <div className="container max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <div className="text-center mb-6">
              <h1 className="text-3xl font-bold text-[#001A72]">Recrutamento Rede Casa</h1>
              <div className="h-1 w-32 bg-gradient-to-r from-[#001A72] to-[#E87722] mx-auto mt-2"></div>
            </div>
            <CardTitle className="text-2xl">Questionário de Entrevista</CardTitle>
            <CardDescription className="text-base">
              Olá, <strong>{candidato?.nome}</strong>! <br />
              Você está se candidatando para a vaga de <strong>{candidato?.vaga?.titulo}</strong>.
              <br />
              Por favor, responda as perguntas abaixo:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {perguntas?.map((pergunta, index) => (
                <div key={index} className="space-y-2">
                  <label className="text-sm font-medium">
                    Pergunta {index + 1}
                  </label>
                  <p className="text-sm text-muted-foreground mb-2 p-3 bg-muted rounded-lg">
                    {pergunta}
                  </p>
                  <Textarea
                    placeholder="Digite sua resposta aqui..."
                    value={respostas[index]}
                    onChange={(e) => handleRespostaChange(index, e.target.value)}
                    rows={5}
                    required
                    className="resize-none"
                  />
                </div>
              ))}

              <Button
                type="submit"
                className="w-full bg-[#001A72] hover:bg-[#001A72]/90"
                disabled={submitting}
                size="lg"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Enviar Respostas
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
