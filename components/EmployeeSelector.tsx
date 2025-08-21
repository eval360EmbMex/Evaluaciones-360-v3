import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EmployeeInfo } from '@/types';

// Icono para el botón de cierre del panel
const XIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

// Icono para el botón de "Atrás"
const ArrowLeftIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
);

// Función auxiliar para determinar el color del indicador de rendimiento
const getScoreColorClass = (score?: number | null): string => {
    if (score === undefined || score === null) {
        return 'bg-slate-400'; // Color neutro para datos no disponibles
    }
    if (score < 3.0) {
        return 'bg-red-500'; // Puntuaciones bajas
    }
    if (score < 4.0) {
        return 'bg-amber-500'; // Puntuaciones medias
    }
    return 'bg-green-500'; // Puntuaciones altas
};

interface EmployeeSelectorProps {
    employees: EmployeeInfo[];
    selectedEmployeeEmail: string | null;
    onSelect: (email: string) => void;
    isOpen: boolean;
    onClose: () => void;
}

export const EmployeeSelector: React.FC<EmployeeSelectorProps> = ({ employees, selectedEmployeeEmail, onSelect, isOpen, onClose }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    // Reinicia el estado cuando el panel se cierra
    useEffect(() => {
        if (!isOpen) {
            setSearchQuery('');
            setSelectedDepartment(null);
        }
    }, [isOpen]);

    const departments = useMemo(() => {
        if (!employees) return [];
        const depts = employees.reduce((acc, employee) => {
            const department = employee.department || 'Sin Departamento';
            acc.add(department);
            return acc;
        }, new Set<string>());
        return Array.from(depts).sort();
    }, [employees]);

    // Efecto para cerrar el panel al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isOpen && panelRef.current && !panelRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, onClose]);

    // Filtra empleados según la búsqueda Y el departamento seleccionado
    const filteredEmployees = useMemo(() => {
        let filtered = employees;

        if (selectedDepartment) {
            filtered = filtered.filter(e => (e.department || 'Sin Departamento') === selectedDepartment);
        }

        if (searchQuery.length > 0) {
            filtered = filtered.filter(e =>
                e.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                e.email.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        return filtered;
    }, [employees, searchQuery, selectedDepartment]);

    // Maneja la selección de un empleado
    const handleSelect = (email: string) => {
        onSelect(email);
        onClose(); // Cierra el panel después de la selección
    };

    const handleDepartmentSelect = (department: string) => {
        setSelectedDepartment(department);
        setSearchQuery(''); // Limpia la búsqueda al cambiar de vista
    };

    const handleGoBack = () => {
        setSelectedDepartment(null);
        setSearchQuery('');
    };

    const renderEmployeeItem = (employee: EmployeeInfo) => (
        <li
            key={employee.email}
            className={`block w-full text-left transition-colors duration-150 ${employee.email === selectedEmployeeEmail ? 'bg-sky-600' : 'hover:bg-slate-700'}`}
        >
            <button onClick={() => handleSelect(employee.email)} className="w-full px-4 py-3 flex items-center space-x-4">
                <div className={`flex-shrink-0 w-3 h-3 rounded-full ${getScoreColorClass(employee.scoreGeneral)}`} title={`Puntuación: ${employee.scoreGeneral?.toFixed(2)}`}></div>
                <div className="flex-1 text-left">
                    <p className="font-semibold text-slate-100">{employee.fullName}</p>
                    <p className="text-sm text-slate-400">{employee.position}</p>
                </div>
                <span className="font-mono text-base font-bold text-slate-300">
                    {employee.scoreGeneral !== undefined ? employee.scoreGeneral.toFixed(2) : 'N/A'}
                </span>
            </button>
        </li>
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Fondo oscuro semi-transparente */}
                    <motion.div
                        className="fixed inset-0 bg-black/60 z-30"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        aria-hidden="true"
                    />

                    {/* Panel lateral deslizable */}
                    <motion.div
                        ref={panelRef}
                        className="fixed top-0 left-0 h-full w-full max-w-md bg-slate-800 border-r border-slate-700 shadow-2xl z-40 flex flex-col"
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        role="dialog"
                        aria-modal="true"
                    >
                        {/* Cabecera del panel */}
                        <header className="flex items-center justify-between p-4 border-b border-slate-700 flex-shrink-0">
                            <div className="flex items-center gap-3">
                                {selectedDepartment && (
                                    <button
                                        onClick={handleGoBack}
                                        className="p-1.5 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                                        aria-label="Volver a departamentos"
                                    >
                                        <ArrowLeftIcon />
                                    </button>
                                )}
                                <h2 className="text-xl font-semibold text-sky-300">
                                    {selectedDepartment ? selectedDepartment : 'Seleccionar Departamento'}
                                </h2>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-1 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                                aria-label="Cerrar panel"
                            >
                                <XIcon />
                            </button>
                        </header>

                        {/* Barra de búsqueda (solo si hay un departamento seleccionado) */}
                        {selectedDepartment && (
                            <div className="p-4 flex-shrink-0">
                                <input
                                    type="text"
                                    placeholder="Buscar por nombre o email..."
                                    className="w-full bg-slate-900 text-slate-200 px-3 py-2 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-shadow"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    autoFocus
                                />
                            </div>
                        )}

                        {/* Lista de departamentos o empleados con scroll */}
                        <div className="flex-1 overflow-y-auto">
                            <ul className="divide-y divide-slate-700/50">
                                {!selectedDepartment ? (
                                    // VISTA DE DEPARTAMENTOS
                                    departments.map(dept => (
                                        <li key={dept}>
                                            <button onClick={() => handleDepartmentSelect(dept)} className="w-full text-left px-4 py-3 hover:bg-slate-700 transition-colors duration-150">
                                                <p className="font-semibold text-slate-100">{dept}</p>
                                            </button>
                                        </li>
                                    ))
                                ) : (
                                    // VISTA DE EMPLEADOS
                                    filteredEmployees.length > 0 ? (
                                        filteredEmployees.map(employee => renderEmployeeItem(employee))
                                    ) : (
                                        <li className="px-4 py-3 text-slate-500 italic text-center">
                                            No se encontraron empleados que coincidan.
                                        </li>
                                    )
                                )}
                            </ul>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};