declare module '@nlpjs/lang-es' {
  export class LangEs {
    tokenize(text: string): string[];
    stem(text: string): string;
  }
}
