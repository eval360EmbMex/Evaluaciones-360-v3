/// Archivo: types/nlpjs-core.d.ts

declare module '@nlpjs/nlp' {
  export class NlpManager {
    constructor(options?: any);
    use(plugin: any): void;
    train(): Promise<void>;
    save(path?: string): Promise<void>;
    tokenizer: {
      tokenize(text: string): string[];
    };
    addLanguage(language: string): void;
    // agrega otros métodos o propiedades que uses
  }
}
