import React, { useMemo } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { SpiderChartDataItem } from '@/types';
import { getDynamicColor } from '@/constants';

interface CustomSpiderChartProps {
  data: SpiderChartDataItem[];
}

export const CustomSpiderChart: React.FC<CustomSpiderChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return <p className="text-center text-slate-400">No hay datos disponibles para mostrar el gráfico.</p>;
  }

  const evaluators = useMemo(() => {
    if (!data || data.length === 0) return [];
    return Object.keys(data[0]).filter(key => key !== 'subject' && key !== 'fullMark');
  }, [data]);
  
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
        <PolarGrid stroke="#475569" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <PolarRadiusAxis angle={30} domain={[0, 5]} tickCount={6} tick={{ fill: 'transparent', fontSize: 10 }} />
        
        {evaluators.map(evaluator => (
           <Radar 
                key={evaluator}
                name={evaluator} 
                dataKey={evaluator} 
                stroke={getDynamicColor(evaluator)} 
                fill={getDynamicColor(evaluator)} 
                fillOpacity={0.25} 
                strokeWidth={2}
            />
        ))}
       
        <Legend wrapperStyle={{ color: '#e2e8f0', paddingTop: '20px' }} />
        <Tooltip
            contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid #475569', borderRadius: '0.5rem', color: '#e2e8f0' }}
            itemStyle={{ color: '#e2e8f0' }}
            labelStyle={{ color: '#cbd5e1', fontWeight: 'bold' }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
};