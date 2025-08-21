// RUTA: components/CycleComparison.tsx
import React, { useState, useEffect } from 'react';
import { MAX_SCORE } from '@/constants';
import { fetchCompetencies } from '@/services/supabaseService';
import { Competency } from '@/types';

interface CycleComparisonProps {
  // Tus props aquí
}

export const CycleComparison: React.FC<CycleComparisonProps> = (props) => {
  const [competencies, setCompetencies] = useState<Competency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Obtener competencias desde Supabase al montar el componente
  useEffect(() => {
    const loadCompetencies = async () => {
      try {
        setLoading(true);
        const competenciesData = await fetchCompetencies();
        setCompetencies(competenciesData);
      } catch (err) {
        console.error('Error loading competencies:', err);
        setError('No se pudieron cargar las competencias');
      } finally {
        setLoading(false);
      }
    };

    loadCompetencies();
  }, []);

  // Crear el array de shortNames (lo que antes buscabas en constants)
  const competencyKeys: string[] = competencies.map((c: Competency) => c.shortName);

  if (loading) {
    return <div>Cargando competencias...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      {/* Tu JSX actual, pero ahora con competencyKeys funcionando */}
      {competencyKeys.map((key: string, index: number) => (
        <div key={index}>
          {/* Tu contenido aquí usando key */}
          {key}
        </div>
      ))}
    </div>
  );
};