// Archivo: @/components/VerticalParallelCoordinatesChart.tsx
import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { HorizontalParallelChartDataPoint } from '@/types';
import { getDynamicColor, MAX_SCORE } from '@/constants';

interface VerticalParallelCoordinatesChartProps {
    data: HorizontalParallelChartDataPoint[];
}

export const VerticalParallelCoordinatesChart: React.FC<VerticalParallelCoordinatesChartProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return <p className="text-center text-slate-400">No hay datos suficientes para el gráfico comparativo.</p>;
    }

    const evaluators = useMemo(() => {
        if (!data || data.length === 0) return [];
        return Object.keys(data[0]).filter(key => key !== 'competencyShortName');
    }, [data]);

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart
                layout="vertical"
                data={data}
                margin={{ top: 20, right: 20, left: 80, bottom: 20 }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <YAxis
                    type="category"
                    dataKey="competencyShortName"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    stroke="#64748b"
                    width={75}
                />
                <XAxis
                    type="number"
                    domain={[1, MAX_SCORE]}
                    ticks={[1, 2, 3, 4, 5]}
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    stroke="#64748b"
                    allowDecimals={false}
                />
                <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid #475569', borderRadius: '0.5rem' }}
                    itemStyle={{ fontWeight: 'bold' }}
                    labelStyle={{ color: '#cbd5e1', fontWeight: 'bold', marginBottom: '8px', display: 'block' }}
                />
                <Legend wrapperStyle={{ color: '#e2e8f0', paddingTop: '10px' }} />

                {evaluators.map(evaluator => (
                    <Line
                        key={evaluator}
                        type="monotone"
                        dataKey={evaluator}
                        name={evaluator}
                        stroke={getDynamicColor(evaluator)}
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: getDynamicColor(evaluator), stroke: '#1e293b', strokeWidth: 1 }}
                        activeDot={{ r: 6, stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                ))}
            </LineChart>
        </ResponsiveContainer>
    );
};