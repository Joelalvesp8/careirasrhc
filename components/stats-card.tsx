
'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Briefcase, Star, Clock, TrendingUp, AlertTriangle } from 'lucide-react';

interface StatCardProps {
  stat: {
    title: string;
    value: number;
    subtitle: string;
    icon: string;
    trend: string;
    color: string;
    isPercentage?: boolean;
  };
  index: number;
}

const iconMap = {
  Briefcase,
  Users,
  Clock,
  Star,
  TrendingUp,
  AlertTriangle,
};

const colorClasses = {
  blue: 'bg-blue-100 text-blue-600',
  green: 'bg-green-100 text-green-600',
  yellow: 'bg-yellow-100 text-yellow-600',
  purple: 'bg-purple-100 text-purple-600',
  emerald: 'bg-emerald-100 text-emerald-600',
  red: 'bg-red-100 text-red-600',
};

export function StatsCard({ stat, index }: StatCardProps) {
  const Icon = iconMap[stat.icon as keyof typeof iconMap] || Briefcase;
  const colorClass = colorClasses[stat.color as keyof typeof colorClasses] || colorClasses.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
    >
      <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            {stat.title}
          </CardTitle>
          <div className={`rounded-full p-2 ${colorClass}`}>
            <Icon className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {stat.trend && stat.trend !== '' && (
              <span className="text-green-600 text-sm mr-1">{stat.trend}</span>
            )}
            {stat.value}
            {stat.isPercentage && '%'}
          </div>
          <p className="text-xs text-gray-500">
            {stat.subtitle}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
