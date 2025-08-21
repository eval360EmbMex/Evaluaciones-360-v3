import React from 'react';
import { MAX_SCORE } from '@/constants';

interface GaugeChartProps {
    value: number;
    size?: number;
}

export const GaugeChart: React.FC<GaugeChartProps> = ({ value, size = 150 }) => {
    const strokeWidth = 15;
    const radius = (size / 2) - strokeWidth;
    const circumference = 2 * Math.PI * radius;
    const percentage = value / MAX_SCORE;
    const offset = circumference - (percentage * circumference);

    const getColor = (val: number) => {
        const p = val / MAX_SCORE;
        if (p < 0.6) return '#ef4444'; // red-500
        if (p < 0.8) return '#f59e0b'; // amber-500
        if (p < 0.9) return '#3b82f6'; // sky-500
        return '#22c55e'; // green-500
    };

    const color = getColor(value);

    return (
        <div style={{ width: size, height: size }} className="relative">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                    className="stroke-slate-700"
                    fill="transparent"
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                    stroke={color}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold" style={{ color }}>
                    {value.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400">/ {MAX_SCORE.toFixed(2)}</span>
            </div>
        </div>
    );
};