
'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users } from 'lucide-react';
import Link from 'next/link';
import { Vaga } from '@/lib/types';

interface JobCardProps {
  vaga: Vaga;
}

export function JobCard({ vaga }: JobCardProps) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getFirstRequirements = (text: string) => {
    return text.split('\n').slice(0, 3).join('\n');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <Card className="h-full bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <Badge variant="secondary" className="bg-casa-orange-100 text-casa-orange-700 border-casa-orange-200">
              {vaga?.status}
            </Badge>
            <div className="flex items-center text-sm text-gray-500">
              <Calendar className="h-4 w-4 mr-1" />
              {formatDate(vaga?.criado_em)}
            </div>
          </div>
          <CardTitle className="text-xl text-casa-blue leading-tight">
            {vaga?.titulo}
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1">
          <div className="mb-4">
            <h4 className="font-medium text-gray-700 mb-2 flex items-center">
              <Users className="h-4 w-4 mr-2 text-casa-blue" />
              Requisitos Básicos:
            </h4>
            <div className="text-sm text-gray-600 whitespace-pre-line">
              {getFirstRequirements(vaga?.requisitos_basicos || '')}
              {(vaga?.requisitos_basicos?.split('\n')?.length || 0) > 3 && '...'}
            </div>
          </div>
        </CardContent>

        <CardFooter>
          <Link href={`/aplicar/${vaga?.id}`} className="w-full">
            <Button className="w-full bg-casa-orange hover:bg-casa-orange-600 text-white">
              <MapPin className="h-4 w-4 mr-2" />
              Candidatar-se
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
