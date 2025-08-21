import React from 'react';

export const ChartSkeleton: React.FC = () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-700/50 rounded-lg">
        <div className="animate-pulse flex flex-col items-center space-y-4 w-full p-8">
            <div className="h-4 bg-slate-600 rounded w-3/4"></div>
            <div className="h-4 bg-slate-600 rounded w-1/2"></div>
            <div className="w-full h-48 bg-slate-600 rounded-md mt-4"></div>
            <div className="h-4 bg-slate-600 rounded w-full"></div>
        </div>
    </div>
);
