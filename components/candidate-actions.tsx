
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ClipboardList, Save, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface Candidato {
  id: string;
  parecer_entrevista?: string | null;
  entrevista_realizada_em?: Date | null;
}

interface CandidateActionsProps {
  candidato: Candidato;
}

export default function CandidateActions({ candidato }: CandidateActionsProps) {
  const router = useRouter();
  const [parecer, setParecer] = useState(candidato.parecer_entrevista || '');
  const [saving, setSaving] = useState(false);

  const handleSaveParecer = async () => {
    if (!parecer.trim()) {
      toast.error('Por favor, digite um parecer antes de salvar');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/candidatos/parecer', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidatoId: candidato.id,
          parecer: parecer.trim(),
        }),
      });

      if (response.ok) {
        toast.success('Parecer salvo com sucesso!');
        router.refresh();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Erro ao salvar parecer');
      }
    } catch (error) {
      toast.error('Erro ao salvar parecer');
      console.error('Error:', error);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date: Date | null | undefined) => {
    if (!date) return null;
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card className="bg-white shadow-lg">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl text-gray-900 flex items-center">
            <ClipboardList className="h-5 w-5 mr-2 text-green-500" />
            Parecer da Entrevista Presencial
          </CardTitle>
          {candidato.entrevista_realizada_em && (
            <Badge className="bg-green-100 text-green-700 border-green-200">
              <Calendar className="h-3 w-3 mr-1" />
              Entrevista realizada em {formatDate(candidato.entrevista_realizada_em)}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label htmlFor="parecer" className="text-sm font-medium text-gray-700">
              Digite o parecer da entrevista presencial
            </Label>
            <p className="text-sm text-gray-500 mb-2">
              Descreva as observações, pontos fortes, pontos de atenção e recomendações sobre o candidato após a entrevista presencial.
            </p>
            <Textarea
              id="parecer"
              value={parecer}
              onChange={(e) => setParecer(e.target.value)}
              placeholder="Digite aqui o parecer da entrevista presencial..."
              className="min-h-[200px]"
            />
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleSaveParecer}
              disabled={saving || !parecer.trim()}
              className="bg-green-600 hover:bg-green-700"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Salvando...' : 'Salvar Parecer'}
            </Button>
          </div>

          {candidato.parecer_entrevista && (
            <div className="mt-6 pt-6 border-t">
              <h4 className="font-medium text-gray-900 mb-3">Parecer Atual:</h4>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-gray-800 whitespace-pre-wrap">
                  {candidato.parecer_entrevista}
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
