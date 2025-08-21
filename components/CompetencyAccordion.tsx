// RUTA: components/CompetencyAccordion.tsx

import React, { useState } from 'react';
import { Competency } from '@/types';
import { BEHAVIOR_TEXT_COLORS } from '@/constants'; // Importar la nueva paleta de colores

interface CompetencyAccordionProps {
  competencies: Competency[];
}

const ChevronDownIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
  </svg>
);

const AccordionItem: React.FC<{ competency: Competency, isOpen: boolean, onClick: () => void }> = ({ competency, isOpen, onClick }) => {
  return (
    <div className="border border-slate-700 rounded-lg overflow-hidden transition-all duration-300">
      <h2>
        <button
          type="button"
          // Estilo del encabezado revertido al original
          className="flex items-center justify-between w-full p-4 font-medium text-left text-sky-300 bg-slate-800 hover:bg-slate-700 transition-colors duration-150"
          onClick={onClick}
          aria-expanded={isOpen}
        >
          <span>{competency.name}</span>
          <ChevronDownIcon className={`w-5 h-5 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </h2>
      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
            <div className="p-4 bg-slate-800/50 border-t border-slate-700">
                {/* --- LÓGICA MODIFICADA AQUÍ --- */}
                {/* Divide la descripción por ";" y colorea cada frase */}
                <div className="flex flex-col space-y-2">
                    {competency.description.split(';').map((behavior, index) => {
                        const trimmedBehavior = behavior.trim();
                        if (trimmedBehavior) {
                            const colorClass = BEHAVIOR_TEXT_COLORS[index % BEHAVIOR_TEXT_COLORS.length];
                            return (
                                <div key={index} className="flex items-start">
                                    <span className={`mr-2 mt-1 shrink-0 h-2 w-2 rounded-full ${colorClass.replace('text', 'bg')}`}></span>
                                    <p className={`text-sm ${colorClass}`}>
                                        {trimmedBehavior}
                                    </p>
                                </div>
                            );
                        }
                        return null;
                    })}
                </div>
                {/* --- FIN DE LA LÓGICA MODIFICADA --- */}
            </div>
        </div>
      </div>
    </div>
  );
};

export const CompetencyAccordion: React.FC<CompetencyAccordionProps> = ({ competencies }) => {
  const [openItemId, setOpenItemId] = useState<string | null>(null);

  const handleToggle = (id: string) => {
    setOpenItemId(openItemId === id ? null : id);
  };

  return (
    <div className="space-y-3">
      {competencies.map(competency => (
        <AccordionItem
          key={competency.id}
          competency={competency}
          isOpen={openItemId === competency.id}
          onClick={() => handleToggle(competency.id)}
        />
      ))}
    </div>
  );
};