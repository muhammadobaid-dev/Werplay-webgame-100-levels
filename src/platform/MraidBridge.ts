export class MraidBridge {
  private ready = false;

  public async waitUntilReady(): Promise<void> {
    const api = window.mraid;
    if (!api) {
      this.ready = true;
      return;
    }

    if (api.getState() !== 'loading') {
      this.ready = true;
      return;
    }

    await new Promise<void>((resolve) => {
      api.addEventListener('ready', () => {
        this.ready = true;
        resolve();
      });
    });
  }

  public open(url: string): void {
    if (!this.ready) return;
    if (window.mraid) window.mraid.open(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
  }

  public onViewabilityChange(listener: (viewable: boolean) => void): void {
    window.mraid?.addEventListener('viewableChange', (value) => {
      listener(value !== false);
    });
  }
}
