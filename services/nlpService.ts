// services/nlpService.ts
// Browser-compatible text processing without node-nlp dependencies

/**
 * Simple tokenizer for Spanish text
 */
function tokenizeSpanish(text: string): string[] {
  // Convert to lowercase and remove punctuation
  const cleanText = text.toLowerCase().replace(/[^\w\s]/g, ' ');
  
  // Split by whitespace and filter empty strings
  const tokens = cleanText.split(/\s+/).filter(token => token.length > 0);
  
  // Spanish stop words (basic list)
  const stopWords = new Set([
    'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su', 'por', 'son', 'con', 'para', 'al', 'una', 'del', 'las', 'los', 'me', 'mi', 'tu', 'si', 'yo', 'pero', 'más', 'este', 'esta', 'ese', 'esa', 'como', 'muy', 'todo', 'todos', 'hay', 'puede', 'debe', 'hacer', 'ser', 'estar', 'tiene', 'han', 'había', 'desde', 'hasta', 'sobre', 'entre', 'sin', 'bajo', 'hacia', 'según'
  ]);
  
  // Filter out stop words and short words
  return tokens.filter(token => 
    token.length > 2 && 
    !stopWords.has(token) &&
    !/^\d+$/.test(token) // Remove numbers
  );
}

/**
 * Procesa texto libre para generar un word cloud.
 * @param text Texto original.
 * @returns Array con objetos { text, value } para el WordCloud.
 */
export function processTextForWordCloud(text: string) {
  const words = tokenizeSpanish(text);
  
  // Contar frecuencia de palabras
  const frequencyMap: Record<string, number> = {};
  for (const word of words) {
    frequencyMap[word] = (frequencyMap[word] || 0) + 1;
  }
  
  // Convertir a formato que acepta react-wordcloud
  return Object.entries(frequencyMap)
    .map(([text, value]) => ({ text, value }))
    .sort((a, b) => b.value - a.value); // Sort by frequency
}

/**
 * Simple intent detection based on keywords
 * @param text Texto original.
 * @returns Resultado del análisis básico.
 */
export function processInput(text: string) {
  const tokens = tokenizeSpanish(text);
  
  // Simple intent detection patterns
  const intents = {
    greeting: ['hola', 'buenos', 'buenas', 'saludos', 'hey'],
    question: ['qué', 'cómo', 'cuándo', 'dónde', 'quién', 'por qué'],
    request: ['necesito', 'quiero', 'puedes', 'ayuda', 'favor'],
    goodbye: ['adiós', 'hasta', 'nos vemos', 'chau', 'bye']
  };
  
  let detectedIntent = 'unknown';
  let confidence = 0;
  
  for (const [intent, keywords] of Object.entries(intents)) {
    const matches = keywords.filter(keyword => 
      tokens.some(token => token.includes(keyword) || keyword.includes(token))
    );
    
    if (matches.length > 0) {
      const currentConfidence = matches.length / keywords.length;
      if (currentConfidence > confidence) {
        detectedIntent = intent;
        confidence = currentConfidence;
      }
    }
  }
  
  return {
    utterance: text,
    locale: 'es',
    languageGuessed: true,
    localeIso2: 'es',
    language: 'Spanish',
    classification: [
      {
        intent: detectedIntent,
        score: confidence
      }
    ],
    intent: detectedIntent,
    score: confidence,
    tokens: tokens,
    entities: [], // Basic implementation doesn't extract entities
    sentiment: {
      score: 0,
      comparative: 0,
      calculation: [],
      tokens: tokens,
      words: [],
      positive: [],
      negative: []
    }
  };
}