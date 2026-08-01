/// <reference types="vite/client" />

interface MraidApi {
  addEventListener(event: string, listener: (...args: unknown[]) => void): void;
  getState(): string;
  open(url: string): void;
}

interface Window {
  mraid?: MraidApi;
}
