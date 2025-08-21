import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { ScoreSet, QualitativeFeedback, Competency } from "@/types";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("VITE_GEMINI_API_KEY no está definida en el archivo .env.local");
}

const genAI = new GoogleGenerativeAI(apiKey);

// MEJORA: Tipo de dato para la nueva respuesta de IA
export interface AnalyzedTheme {
    theme: string;
    sentiment: 'positivo' | 'negativo' | 'neutro';
    keywords: string[];
    example: string;
}

export async function generateQualitativeAnalysis(
  scores: Record<string, ScoreSet>, 
  competenciesData: Competency[]
): Promise<QualitativeFeedback> {
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.5,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 1024,
    },
    safetySettings: [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
    ],
  });

  const lines: string[] = competenciesData.map((c) => {
    const competencyScores = scores[c.id] || {};
    const selfScore = competencyScores['Autoevaluacion']?.toFixed(2) || 'N/A';
    const leaderScore = competencyScores['Manager']?.toFixed(2) || 'N/A';
    const peersScore = competencyScores['Par']?.toFixed(2) || 'N/A';
    const subordinatesScore = competencyScores['Subordinado']?.toFixed(2) || 'N/A';
    const otherScore = competencyScores['Otro']?.toFixed(2) || 'N/A';
    const overallScore = competencyScores['promedio']?.toFixed(2) || 'N/A';
    
    return `- ${c.name}: Autoevaluación=${selfScore}, Jefe=${leaderScore}, Pares=${peersScore}, Colaboradores=${subordinatesScore}, Otro=${otherScore}, Promedio=${overallScore}`;
  });

  const prompt = `
    Eres un experto en desarrollo de talento y recursos humanos. Analiza los siguientes resultados de una evaluación 360°.
    Identifica las 3 fortalezas más destacadas y las 3 áreas de oportunidad más importantes para esta persona.
    Basa tu análisis en las puntuaciones más altas para las fortalezas y las más bajas para las áreas de oportunidad.
    También considera las brechas significativas entre la autoevaluación y la percepción de los demás (Promedio de Otros).

    Resultados de la Evaluación:
    ${lines.join('\n')}

    Responde únicamente con un objeto JSON que siga esta estructura exacta:
    {
      "strengths": ["fortaleza1", "fortaleza2", "fortaleza3"],
      "areasForImprovement": ["area1", "area2", "area3"]
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();

    const parsed: QualitativeFeedback = JSON.parse(text);
    return parsed;

  } catch (error) {
    console.error("Error generando análisis con Gemini:", error);
    return {
      strengths: ["Error al generar análisis de fortalezas con IA."],
      areasForImprovement: ["Error al generar análisis de áreas de oportunidad con IA."]
    };
  }
}

// MEJORA: Nueva función para análisis de temas con IA
/**
 * Analiza una lista de comentarios de texto libre para extraer los temas principales.
 * @param comments - Un array de strings con los comentarios.
 * @param topN - El número de temas a devolver.
 * @returns Una promesa que resuelve a un array de temas analizados.
 */
export async function analyzeThemesFromText(
  comments: string[],
  topN: number = 5
): Promise<AnalyzedTheme[]> {
  if (!comments || comments.join("").trim().length === 0) {
    return [];
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.7,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 2048,
    },
    safetySettings: [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
    ],
  });

  const fullText = comments.join('\n- ');

  const prompt = `
    Eres un experto en análisis de feedback de Recursos Humanos. Lee los siguientes comentarios de una evaluación 360.
    Tu tarea es identificar los ${topN} temas conceptuales más importantes mencionados en el texto. No solo cuentes palabras.
    
    Para cada tema, realiza lo siguiente:
    1.  **Identifica el tema principal:** Resume el concepto en 2-3 palabras (ej. "Liderazgo de Equipo", "Comunicación con Cliente", "Gestión de Proyectos").
    2.  **Determina el sentimiento:** Clasifícalo como "positivo", "negativo" o "neutro".
    3.  **Extrae palabras clave:** Lista 2-3 palabras clave que sustentan el tema.
    4.  **Proporciona un ejemplo:** Cita una frase corta y anónima del texto que mejor represente el tema.

    Comentarios para analizar:
    - ${fullText}

    Responde únicamente con un objeto JSON que contenga una clave "themes" cuyo valor sea un array de objetos.
    Cada objeto debe seguir esta estructura exacta:
    {
      "theme": "string",
      "sentiment": "string ('positivo', 'negativo', o 'neutro')",
      "keywords": ["string"],
      "example": "string"
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();
    
    const parsedResult = JSON.parse(text);
    return parsedResult.themes || [];

  } catch (error) {
    console.error("Error generando análisis de temas con Gemini:", error);
    return [
      {
        theme: "Error de Análisis",
        sentiment: "negativo",
        keywords: ["error", "IA"],
        example: "No se pudo procesar el análisis de temas cualitativos."
      }
    ];
  }
}
