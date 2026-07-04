export function setupMutationObserver(
  originalGallery: Element,
  isMobile: boolean,
  onSync: () => void,
): void {
  // Определяем контейнер для наблюдения в зависимости от типа галереи
  const observerTarget = originalGallery;

  if (!observerTarget) {
    return;
  }

  const observer = new MutationObserver(() => {
    onSync();
  });

  onSync();

  observer.observe(observerTarget, {
    childList: true,
    subtree: true,
  });
}
