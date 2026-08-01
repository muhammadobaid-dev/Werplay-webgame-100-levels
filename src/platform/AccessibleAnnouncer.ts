export function announce(message: string): void {
  const element = document.querySelector<HTMLElement>('#game-status');
  if (element) element.textContent = message;
}
