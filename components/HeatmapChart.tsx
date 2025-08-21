import React from 'react';
import { HeatmapDataItem } from '@/types';
import { EVALUATOR_ORDER } from '@/constants';

const getColorByValue = (value: number | undefined): string => {
    if (value === undefined || value === null) return 'bg-gray-500';
    if (value <= 2.0) return 'bg-red-600';
    if (value <= 3.0) return 'bg-orange-500';
    if (value <= 4.0) return 'bg-yellow-400';
    if (value <= 4.5) return 'bg-blue-500';
    return 'bg-green-600';
};

const HeaderCell: React.FC<{ title: string }> = ({ title }) => {
    // Formateo del título para mejor legibilidad
    let displayTitle = title.replace(/_/g, ' ');
    if (displayTitle === 'Autoevaluacion') displayTitle = 'Auto Evaluación';
    if (displayTitle === 'perfil ideal') displayTitle = 'Perfil Ideal';
    if (displayTitle === 'promedio') displayTitle = 'Promedio';

    return (
        <th className="p-2 text-xs font-semibold text-sky-300 uppercase tracking-wider text-center sticky top-0 bg-slate-800 z-10 capitalize">{displayTitle}</th>
    );
};

const CompetencyCell: React.FC<{ name: string }> = ({ name }) => (
    <td className="p-2 text-sm font-medium text-slate-300 whitespace-nowrap sticky left-0 bg-slate-800">{name}</td>
);

const ScoreCell: React.FC<{ score: number | undefined, isIdeal?: boolean }> = ({ score, isIdeal = false }) => {
    const value = score !== undefined ? score.toFixed(2) : 'N/A';
    const colorClass = isIdeal ? 'bg-green-600' : getColorByValue(score);

    return (
        <td className="p-2 text-center relative group cursor-pointer">
            <div className={`w-full h-full rounded-md flex items-center justify-center font-mono text-sm font-bold text-white ${colorClass} transition-colors`}>
                {value}
            </div>
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-max px-2 py-1 bg-slate-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-20 shadow-lg">
                Detalle: {value} / 5.00
            </div>
        </td>
    );
};

// Leyenda de Calificación compacta
const CalificationLegend: React.FC = () => (
    <div className="bg-slate-800/70 p-2 rounded-t-lg border border-b-0 border-slate-700">
        <div className="flex items-center gap-2 text-[10px] overflow-x-auto">
            <span className="text-slate-400 font-semibold whitespace-nowrap">Leyenda de Calificación:</span>
            <div className="flex gap-1">
                <span className="bg-red-600 text-white px-2 py-0.5 rounded font-medium">Deficiente (0 - 2)</span>
                <span className="bg-orange-500 text-white px-2 py-0.5 rounded font-medium">Necesita mejorar (2.01 - 3)</span>
                <span className="bg-yellow-400 text-white px-2 py-0.5 rounded font-medium">Bueno (3.01 - 4)</span>
                <span className="bg-blue-500 text-white px-2 py-0.5 rounded font-medium">Muy bueno (4.01 - 4.5)</span>
                <span className="bg-green-600 text-white px-2 py-0.5 rounded font-medium">Sobresaliente (4.51 - 5)</span>
                <span className="bg-gray-500 text-white px-2 py-0.5 rounded font-medium">N/A (No Aplica / Sin Datos)</span>
            </div>
        </div>
    </div>
);

export const HeatmapChart: React.FC<{ data: HeatmapDataItem[] }> = ({ data }) => {
    if (!data || data.length === 0) {
        return <p className="text-center text-slate-400">No hay datos disponibles para la heatmap.</p>;
    }
    
    const evaluators = EVALUATOR_ORDER;

    return (
        <div>
            {/* Leyenda de Calificación integrada */}
            <CalificationLegend />
            
            {/* Tabla Heatmap */}
            <div className="overflow-x-auto relative rounded-b-lg border border-slate-700 bg-slate-900/30" style={{ maxHeight: '600px' }}>
                <table className="min-w-full border-collapse table-fixed">
                    <thead>
                        <tr>
                            <th className="p-2 text-sm font-semibold text-slate-300 uppercase tracking-wider text-left sticky top-0 left-0 bg-slate-800 z-20 w-1/4">Competencia</th>
                            {evaluators.map(e => <HeaderCell key={e} title={e} />)}
                        </tr>
                    </thead>
                    <tbody className="bg-slate-800/50">
                        {data.map(({ competencyId, competencyName, scores }) => (
                            <tr key={competencyId} className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors duration-150">
                                <CompetencyCell name={competencyName} />
                                {evaluators.map(evaluator => (
                                    <ScoreCell 
                                        key={evaluator} 
                                        score={scores[evaluator]} 
                                        isIdeal={evaluator === 'perfil_ideal'} 
                                    />
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};