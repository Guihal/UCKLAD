const observers = new Map<Element, MutationObserver>();

export function setupLazyLoadingObserver(
  originalImg: Element,
  customImg: HTMLImageElement,
): void {
  const callback = () => {
    const el = originalImg.querySelector(".t-slds__bgimg, img") || originalImg;
    if (!el) return;
    const newSrc = el.getAttribute("src") || el.getAttribute("data-original");
    if (newSrc === customImg.src) return;

    customImg.src = newSrc;
  };
  const observer = new MutationObserver(callback);
  callback();
  observer.observe(originalImg.parentNode, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["src", "data-original"],
  });

  observers.set(originalImg, observer);
}

export function disconnectLazyLoadingObserver(): void {
  observers.forEach((observer) => {
    observer.disconnect();
  });
  observers.clear();
}
