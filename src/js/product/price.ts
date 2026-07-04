import { elementReady } from "../utils/elementReady";

export async function setupPriceAnimation() {
  const priceWrapper = await elementReady("js-store-price-wrapper");

  const clone = priceWrapper.cloneNode(true) as HTMLElement;
  priceWrapper.style.display = "none";
  priceWrapper.after(clone);

  const originalPrice = priceWrapper.querySelector(
    ".js-store-prod-price-val",
  ) as HTMLElement;

  const clonePrice = clone.querySelector(
    ".js-store-prod-price-val",
  ) as HTMLElement;

  const originalPriceOld = priceWrapper.querySelector(
    ".js-store-prod-price-old-val",
  ) as HTMLElement;

  const clonePriceOld = clone.querySelector(
    ".js-store-prod-price-old-val",
  ) as HTMLElement;

  if (originalPrice && clonePrice) {
    setupPriceObserver(originalPrice, clonePrice);
  }

  if (originalPriceOld && clonePriceOld) {
    setupPriceObserver(originalPriceOld, clonePriceOld);
  }
}

function setupPriceObserver(
  source: HTMLElement,
  target: HTMLElement,
  duration: number = 500,
) {
  let canAnimate = false;
  setTimeout(() => {
    canAnimate = true;
  }, 1000);

  const formatNumber = (num: number) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };

  const animateValue = (startValue: number, endValue: number) => {
    if (!canAnimate) {
      target.textContent = formatNumber(endValue);
      return;
    }
    const startTime = performance.now();

    function animate(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easedProgress = easeOutQuad(progress);
      const currentValue = Math.floor(
        startValue + (endValue - startValue) * easedProgress,
      );
      target.textContent = formatNumber(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        target.textContent = formatNumber(endValue);
      }
    }

    requestAnimationFrame(animate);
  };

  function easeOutQuad(t: number): number {
    return t * (2 - t);
  }

  const observer = new MutationObserver(() => {
    if (!canAnimate) {
      const targetStr =
        source.getAttribute("data-product-price-def") ||
        source.textContent ||
        "0";
      const targetValue = parseFloat(targetStr.replace(/\D/g, "")) || 0;
      target.textContent = formatNumber(targetValue);
      return;
    }
    const targetStr =
      source.getAttribute("data-product-price-def") ||
      source.textContent ||
      "0";
    const targetValue = parseFloat(targetStr.replace(/\D/g, "")) || 0;

    const currentStr = target.textContent || "0";
    const currentValue = parseFloat(currentStr.replace(/\D/g, "")) || 0;

    if (currentValue !== targetValue) {
      animateValue(currentValue, targetValue);
    }
  });

  observer.observe(source, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
  });

  const initialValue =
    parseFloat(
      (source.getAttribute("data-product-price-def") || "0").replace(/\D/g, ""),
    ) || 0;
  animateValue(0, initialValue);
}
