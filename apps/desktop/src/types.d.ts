export {};

declare global {
  interface Window {
    commonsHarness?: {
      cwd: string;
      snapshot(options: { origin: string; space: string }): Promise<any>;
      openExternal(url: string): Promise<void>;
      run(options: { origin: string; space: string; cwd: string }): Promise<any>;
      onRunEvent(callback: (event: any) => void): () => void;
    };
  }
}
