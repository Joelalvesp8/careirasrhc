
'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Sparkles, Users, Trophy } from 'lucide-react';

export function Hero() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex justify-center mb-6">
            <div className="relative">
              <Sparkles className="h-16 w-16 text-casa-orange" />
              <div className="absolute inset-0 animate-pulse bg-casa-orange/20 rounded-full"></div>
            </div>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-casa-blue mb-6">
            Recrutamento
            <span className="text-casa-orange block">Rede Casa</span>
          </h1>

          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Revolucione seu processo de contratação com inteligência artificial avançada.
            Encontre os melhores talentos com análise automatizada de currículos.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              size="lg" 
              className="bg-casa-orange hover:bg-casa-orange-600 text-white"
              onClick={() => {
                const vagasSection = document.querySelector('[data-section="vagas"]');
                if (vagasSection) {
                  vagasSection.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              <Users className="h-5 w-5 mr-2" />
              Ver Vagas Disponíveis
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-casa-blue text-casa-blue hover:bg-casa-blue hover:text-white"
              onClick={() => {
                const featuresSection = document.querySelector('[data-section="features"]');
                if (featuresSection) {
                  featuresSection.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              <Trophy className="h-5 w-5 mr-2" />
              Saiba Mais
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <motion.div
              className="bg-white/60 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <div className="bg-casa-blue-100 rounded-full w-12 h-12 flex items-center justify-center mb-4 mx-auto">
                <Sparkles className="h-6 w-6 text-casa-blue" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-casa-blue">Análise IA</h3>
              <p className="text-gray-600">
                Sistema inteligente analisa currículos automaticamente
              </p>
            </motion.div>

            <motion.div
              className="bg-white/60 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              <div className="bg-casa-orange-100 rounded-full w-12 h-12 flex items-center justify-center mb-4 mx-auto">
                <Users className="h-6 w-6 text-casa-orange" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-casa-orange">Triagem Eficiente</h3>
              <p className="text-gray-600">
                Filtragem inteligente dos melhores candidatos
              </p>
            </motion.div>

            <motion.div
              className="bg-white/60 rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <div className="bg-casa-blue-100 rounded-full w-12 h-12 flex items-center justify-center mb-4 mx-auto">
                <Trophy className="h-6 w-6 text-casa-blue" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-casa-blue">Perguntas Personalizadas</h3>
              <p className="text-gray-600">
                Gera perguntas de entrevista específicas para cada candidato
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
