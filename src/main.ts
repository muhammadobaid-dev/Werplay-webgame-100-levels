import './styles.css';
import { audioService } from './platform/AudioService';
import { MraidBridge } from './platform/MraidBridge';

async function bootstrap(): Promise<void> {
  const mraid = new MraidBridge();
  await mraid.waitUntilReady();
  mraid.onViewabilityChange((viewable) => {
    if (!viewable) audioService.suspend();
  });
  const { createGame } = await import('./game/createGame');
  const game = createGame();
  window.addEventListener('pagehide', () => {
    game.destroy(true);
  }, { once: true });
}

void bootstrap().catch(() => {
  const fallback = document.querySelector<HTMLElement>('#fallback');
  if (fallback) fallback.hidden = false;
});
