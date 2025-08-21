import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ScoreSet, Competency } from '@/types';
import { GaugeChart } from "@/components/GaugeChart";
import { AnimatedCard } from "@/components/AnimatedCard";

interface MetricsPanelProps {
    scores: Record<string, ScoreSet>;
    competenciesData: Competency[];
    getTopCompetencies: (scores: Record<string, ScoreSet>, type: 'strengths' | 'weaknesses', count?: number) => Array<{id: string, name: string, score?: number}>;
}

const calculateOverallAverage = (scores: Record<string, ScoreSet>): number => {
    const allAverages = Object.values(scores)
        .map(s => s['promedio'])
        .filter((s): s is number => s !== undefined && s !== null);
    
    if (allAverages.length === 0) return 0;
    
    const sum = allAverages.reduce((acc, curr) => acc + curr, 0);
    return parseFloat((sum / allAverages.length).toFixed(2));
};

const MetricCard: React.FC<{ title: string, children: React.ReactNode, variant: 'neutral' | 'positive' | 'negative' }> = ({ title, children, variant }) => {
    const variants = {
        neutral: 'from-sky-900/20 to-sky-800/20 border-sky-700/50',
        positive: 'from-green-900/20 to-green-800/20 border-green-700/50',
        negative: 'from-amber-900/20 to-amber-800/20 border-amber-700/50',
    };
    return (
        <div className={`bg-gradient-to-br ${variants[variant]} rounded-xl p-6 border h-full`}>
            <h3 className="text-lg font-semibold text-slate-300 mb-4">{title}</h3>
            {children}
        </div>
    )
}

export const MetricsPanel: React.FC<MetricsPanelProps> = ({ scores, competenciesData, getTopCompetencies }) => {
    const overallAverage = useMemo(() => calculateOverallAverage(scores), [scores]);
    const topStrengths = useMemo(() => getTopCompetencies(scores, 'strengths'), [scores, getTopCompetencies]);
    const topImprovements = useMemo(() => getTopCompetencies(scores, 'weaknesses'), [scores, getTopCompetencies]);

    return (
        <AnimatedCard>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <MetricCard title="Promedio General" variant="neutral">
                    <div className="flex items-center justify-center h-full">
                       <GaugeChart value={overallAverage} />
                    </div>
                </MetricCard>

                <MetricCard title="Fortalezas Clave" variant="positive">
                    <ul className="space-y-3">
                        {topStrengths.map(item => (
                            <li key={item.id} className="flex justify-between items-center text-sm">
                                <span className="text-slate-300">{item.name}</span>
                                <span className="font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded">{item.score?.toFixed(2)}</span>
                            </li>
                        ))}
                    </ul>
                </MetricCard>

                <MetricCard title="Áreas de Oportunidad" variant="negative">
                    <ul className="space-y-3">
                        {topImprovements.map(item => (
                            <li key={item.id} className="flex justify-between items-center text-sm">
                                <span className="text-slate-300">{item.name}</span>
                                <span className="font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded">{item.score?.toFixed(2)}</span>
                            </li>
                        ))}
                    </ul>
                </MetricCard>
            </div>
        </AnimatedCard>
    );
};