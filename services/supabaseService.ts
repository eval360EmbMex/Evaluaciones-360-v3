import { supabase } from '@/services/supabaseClient';
import { EvaluationData, EmployeeInfo, ScoreSet, HeatmapRow, Comentario360, Competency } from '@/types';
import { generateQualitativeAnalysis } from '@/services/geminiService';

export async function fetchCompetencies(): Promise<Competency[]> {
  const { data: competencias, error: competenciasError } = await supabase
    .from('competencias_master')
    .select('*')
    .eq('activa', true)
    .order('orden_display', { ascending: true });

  if (competenciasError || !competencias) {
    console.error('Error fetching competencias:', competenciasError);
    throw new Error('No se pudieron cargar las competencias.');
  }

  const { data: comportamientos, error: comportamientosError } = await supabase
    .from('comportamientos_competencia')
    .select('*')
    .order('numero_comportamiento', { ascending: true });

  if (comportamientosError) {
    console.error('Error fetching comportamientos:', comportamientosError);
  }

  const competenciasCompletas: Competency[] = competencias.map(comp => {
    const comportamientosComp = comportamientos?.filter(
      (c: any) => c.competencia_id === comp.id
    ) || [];
    const descripcionCompleta = comportamientosComp
      .map((c: any) => c.descripcion_comportamiento)
      .join('; ');
      
    const shortName = comp.nombre_competencia
      .split(' ')
      .map((word: string) => { // CORRECCIÓN: Tipo explícito para 'word'
        if (['y', 'de', 'para', 'con', 'la'].includes(word.toLowerCase())) return '';
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .filter((w: string) => w) // CORRECIÓN: Tipo explícito para 'w'
      .join(' ')
      .substring(0, 30); // CORRECCIÓN: Límite aumentado a 30

    return {
      id: comp.id,
      name: comp.nombre_competencia,
      shortName: shortName,
      description: descripcionCompleta || 'Sin descripción disponible'
    };
  });

  return competenciasCompletas;
}

export async function fetchEmployees(): Promise<EmployeeInfo[]> {
  const { data, error } = await supabase
    .from('evaluados_resumen')
    .select('e_id, nombre_completo, email, puesto, departamento, score_general_promedio')
    .order('nombre_completo', { ascending: true });

  if (error) {
    console.error("Error fetching employees:", error);
    throw new Error('No se pudo obtener la lista de empleados.');
  }

  return data?.map((employee: any) => ({
    email: employee.email || employee.e_id,
    fullName: employee.nombre_completo,
    position: employee.puesto,
    department: employee.departamento,
    cycle: '2024-Q1',
    employeeId: employee.e_id,
    scoreGeneral: employee.score_general_promedio
  })) || [];
}

export async function fetchEvaluationData(employeeIdOrEmail: string, competenciesData: Competency[]): Promise<EvaluationData> {
  if (!employeeIdOrEmail) {
    throw new Error("No se ha proporcionado un identificador de empleado.");
  }

  let employeeId: string;

  if (/^\d/.test(employeeIdOrEmail)) {
    employeeId = employeeIdOrEmail;
  } else {
    const employeeResponse = await supabase
      .from('evaluados_resumen')
      .select('e_id')
      .eq('email', employeeIdOrEmail)
      .single();

    if (employeeResponse.error || !employeeResponse.data) {
      console.error("Error finding employee by email:", employeeResponse.error);
      throw new Error(`No se encontró el empleado con email: ${employeeIdOrEmail}`);
    }
    employeeId = employeeResponse.data.e_id;
  }

  const infoResponse = await supabase
    .from('evaluados_resumen')
    .select('*')
    .eq('e_id', employeeId)
    .single();
    
  if (infoResponse.error || !infoResponse.data) {
    console.error(`Error fetching employee info for ${employeeId}:`, infoResponse.error);
    throw new Error(`No se encontraron datos para el empleado ${employeeId}.`);
  }
  const employeeInfo = infoResponse.data;

  const heatmapResponse = await supabase
    .from('heatmap_data')
    .select('*')
    .eq('e_id', employeeId)
    .order('orden_display');
  const heatmapData = heatmapResponse.data || [];
  if (heatmapResponse.error) {
    console.error('Error fetching heatmap data:', heatmapResponse.error);
  }

  const rpcResponse = await supabase.rpc('get_radar_data', { evaluado_id: employeeId });
  const radarData = rpcResponse.data || null;
  if (rpcResponse.error) {
    console.error('Error fetching radar data:', rpcResponse.error);
  }

  const comentariosResponse = await supabase
    .from('comentarios_360')
    .select('tipo_comentario, comentario_texto')
    .eq('e_id', employeeId);
  const comentarios = comentariosResponse.data || [];
  if (comentariosResponse.error) {
    console.error('Error fetching comments:', comentariosResponse.error);
  }

  const dbKeyToAppKeyMap: Record<string, string> = {
    'Auto evaluación': 'Autoevaluacion', 'auto evaluación': 'Autoevaluacion', 'Auto evaluacion': 'Autoevaluacion', 'auto evaluacion': 'Autoevaluacion', 'Autoevaluacion': 'Autoevaluacion', 'autoevaluacion': 'Autoevaluacion',
    'Manager': 'Manager', 'manager': 'Manager', 'Jefe': 'Manager', 'jefe': 'Manager',
    'Par': 'Par', 'par': 'Par', 'Pares': 'Par', 'pares': 'Par',
    'Subordinado': 'Subordinado', 'subordinado': 'Subordinado', 'Colaboradores': 'Subordinado', 'colaboradores': 'Subordinado',
    'Otro/Externo': 'Otro', 'otro/externo': 'Otro', 'Otro': 'Otro', 'otro': 'Otro', 'Externo': 'Otro', 'externo': 'Otro',
    'Promedio': 'promedio', 'promedio': 'promedio', 'Promedio General': 'promedio', 'promedio general': 'promedio',
    'Perfil Ideal': 'perfil_ideal', 'perfil ideal': 'perfil_ideal', 'perfil_ideal': 'perfil_ideal', 'Perfil_Ideal': 'perfil_ideal'
  };

  const competenciesScores: Record<string, ScoreSet> = {};
  const NON_EVALUATOR_COLUMNS = new Set(['e_id', 'evaluado', 'puesto', 'departamento', 'competencia', 'orden_display']);

  heatmapData.forEach((row: HeatmapRow) => {
      const competencia = competenciesData.find((c: Competency) => c.name.toLowerCase() === row.competencia.toLowerCase() || c.id === row.competencia.toLowerCase().replace(/\s+/g, '_'));
      if (competencia) {
        const scoreSet: ScoreSet = {};
        for (const dbKey in row) {
          if (Object.prototype.hasOwnProperty.call(row, dbKey) && !NON_EVALUATOR_COLUMNS.has(dbKey)) {
            const score = (row as any)[dbKey];
            if (score !== null && score !== undefined) {
              const appKey = dbKeyToAppKeyMap[dbKey];
              if (appKey) scoreSet[appKey] = Number(score);
            }
          }
        }
        competenciesScores[competencia.id] = scoreSet;
      }
    });

  const fortalezas: string[] = [];
  const areasDeOportunidad: string[] = [];
  const comentariosGenerales: string[] = [];
  
  comentarios.forEach((comentario: Comentario360) => {
      switch (comentario.tipo_comentario) {
        case 'fortaleza': fortalezas.push(comentario.comentario_texto); break;
        case 'area_mejora': areasDeOportunidad.push(comentario.comentario_texto); break;
        case 'general': comentariosGenerales.push(comentario.comentario_texto); break;
      }
    });

  let qualitativeFeedback;
  if (fortalezas.length === 0 && areasDeOportunidad.length === 0 && Object.keys(competenciesScores).length > 0) {
    qualitativeFeedback = await generateQualitativeAnalysis(competenciesScores, competenciesData);
  } else {
    qualitativeFeedback = {
      strengths: fortalezas,
      areasForImprovement: areasDeOportunidad,
      generalComments: comentariosGenerales
    };
  }

  return {
    evaluatedPersonName: employeeInfo.nombre_completo,
    evaluationTitle: '2025', // CORRECCIÓN: Título actualizado
    evaluationDate: employeeInfo.fecha_ultima_actualizacion || new Date().toISOString(),
    position: employeeInfo.puesto,
    department: employeeInfo.departamento,
    competenciesScores,
    qualitativeFeedback,
    metadata: {
      totalEvaluadores: employeeInfo.total_evaluadores || 0,
      evaluadoresCompletados: employeeInfo.evaluadores_completados || 0,
      scoreGeneralPromedio: employeeInfo.score_general_promedio || 0,
      radarChartData: radarData,
    }
  };
}
