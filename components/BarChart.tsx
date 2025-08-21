import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { BarChartDataItem } from '@/types';
import { getDynamicColor, MAX_SCORE } from '@/constants';

interface CustomBarChartProps {
  data: BarChartDataItem[];
}

export const CustomBarChart: React.FC<CustomBarChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return <p className="text-center text-slate-400">No hay datos para el gráfico.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 50, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
        <XAxis type="number" domain={[0, MAX_SCORE]} tick={{ fill: '#94a3b8', fontSize: 12 }} stroke="#64748b" />
        <YAxis type="category" dataKey="name" width={100} tick={{ fill: '#94a3b8', fontSize: 11 }} stroke="#64748b" interval={0} />
        <Tooltip
            contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid #475569', borderRadius: '0.5rem' }}
            formatter={(value: number, name: string, props?: any) => [`${value.toFixed(2)} / ${MAX_SCORE}`, "Puntuación"]}
            labelStyle={{ fontWeight: 'bold', color: '#cbd5e1' }}
        />
        <Bar dataKey="score" name="Puntuación" radius={[0, 5, 5, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={getDynamicColor(entry.name)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};