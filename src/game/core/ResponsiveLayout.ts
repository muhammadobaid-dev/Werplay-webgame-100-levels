export interface GameLayout {
  readonly width: number;
  readonly height: number;
  readonly centerX: number;
  readonly centerY: number;
  readonly arenaRadius: number;
  readonly hudY: number;
  readonly instructionY: number;
  readonly isPortrait: boolean;
  readonly safeMargin: number;
  readonly uiScale: number;
}

export function calculateLayout(width: number, height: number): GameLayout {
  const isPortrait = height >= width;
  const shortSide = Math.min(width, height);
  const safeMargin = Math.max(18, Math.min(42, shortSide * 0.055));
  const uiScale = Math.max(0.74, Math.min(1.35, shortSide / 520));
  const reservedHud = isPortrait ? 136 * uiScale : 82 * uiScale;
  const radiusByWidth = (width - safeMargin * 2) * (isPortrait ? 0.43 : 0.31);
  const radiusByHeight = (height - reservedHud - safeMargin * 2) * (isPortrait ? 0.37 : 0.43);
  const arenaRadius = Math.max(118, Math.min(330, radiusByWidth, radiusByHeight));
  const centerX = isPortrait ? width * 0.5 : width * 0.54;
  const centerY = isPortrait
    ? Math.max(reservedHud + arenaRadius + 8, height * 0.53)
    : height * 0.54;

  return {
    width,
    height,
    centerX,
    centerY,
    arenaRadius,
    hudY: safeMargin,
    instructionY: Math.min(height - safeMargin - 26 * uiScale, centerY + arenaRadius + 52 * uiScale),
    isPortrait,
    safeMargin,
    uiScale,
  };
}
