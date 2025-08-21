import React, { useRef, useState, useLayoutEffect } from 'react';
import { WordCloud } from '@isoterik/react-word-cloud';

interface WordCloudChartProps {
  words?: { text: string; value: number }[];
  isLoading?: boolean;
}

const MIN_WORDS_FOR_CHART = 5;

export const WordCloudChart: React.FC<WordCloudChartProps> = ({ words = [], isLoading = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const resizeObserver = new ResizeObserver(entries => {
      if (entries.length > 0) {
        const { width, height } = entries[0].contentRect;
        setSize({ width, height });
      }
    });
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, []);

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-700/30 rounded-lg animate-pulse">
        <p className="text-slate-400">Generando nube de temas...</p>
      </div>
    );
  }

  if (!words || words.length < MIN_WORDS_FOR_CHART) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-800/50 rounded-lg p-4">
        <p className="text-slate-400 text-center text-sm">
          No hay suficientes datos para generar una nube de temas significativa.
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full relative">
      {size.width > 0 && (
        <WordCloud
          width={size.width}
          height={size.height}
          words={words}
          fontSize={word => 12 + word.value * 2}
        />
      )}
    </div>
  );
};
