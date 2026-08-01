export class Haptics {
  public perfect(): void {
    this.vibrate(50);
  }

  public hit(): void {
    this.vibrate([100, 50, 100]);
  }

  private vibrate(pattern: number | number[]): void {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  }
}

export const haptics = new Haptics();
