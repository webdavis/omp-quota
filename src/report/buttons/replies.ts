export interface Replies {
  attach(markdown: string, otherwise: () => void): void;
}
