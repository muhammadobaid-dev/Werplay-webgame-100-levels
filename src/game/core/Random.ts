export class Random {
  private state: number;

  public constructor(seed = Date.now()) {
    this.state = seed >>> 0 || 0x9e3779b9;
  }

  public next(): number {
    let value = this.state;
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    this.state = value >>> 0;
    return this.state / 0x1_0000_0000;
  }

  public between(min: number, max: number): number {
    return min + (max - min) * this.next();
  }

  public sign(): -1 | 1 {
    return this.next() < 0.5 ? -1 : 1;
  }
}
