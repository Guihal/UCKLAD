import { ProductGallery } from "../types";
import type { GalleryImage } from "./types";

function normalizeUrl(url: string): string {
  if (!url) return "";
  return url
    .replace(/^https?:\/\/[^\/]+/, "") // Убираем протокол и домен
    .replace(/\/\-[^\/]+\//g, "/") // Убираем /-/resize/.../
    .replace(/\?.*$/, ""); // Убираем query-параметры
}

function hideElement(element: HTMLElement | null): void {
  if (!element) return;
  element.style.display = "none";
  element.classList.add("guihal-hidden");
}

export function filterAdditionalImages(
  imageData: GalleryImage[],
  productGallery: ProductGallery[] | undefined,
  originalGallery: Element,
  currentIsMobile: boolean,
): GalleryImage[] {
  if (!productGallery || productGallery.length === 0) {
    return imageData;
  }

  // Предварительно нормализуем галерею из скрипта
  const normalizedScriptGallery = productGallery.map((item) => {
    const norm = normalizeUrl(item.img || "");
    const filename = norm.split("/").pop();
    return {
      ...item,
      normUrl: norm,
      filename: filename,
    };
  });

  const filtered = imageData.filter((img) => {
    const normSrc = normalizeUrl(img.src);
    const normOrig = normalizeUrl(img.originalSrc);
    const filenameSrc = normSrc.split("/").pop();
    const filenameOrig = normOrig.split("/").pop();

    // Ищем соответствие в данных скрипта
    const scriptItem = normalizedScriptGallery.find(
      (item) =>
        (item.filename &&
          (item.filename === filenameSrc ||
            item.filename === filenameOrig)) ||
        item.normUrl === normSrc ||
        item.normUrl === normOrig,
    );

    let shouldExclude = false;
    if (scriptItem && scriptItem.alt?.startsWith("Дополнительно:")) {
      shouldExclude = true;

      // Сразу скрываем соответствующие элементы в оригинальной галерее
      if (currentIsMobile) {
        // Для мобильной галереи скрываем .t-slds__item по data-zoom-target
        if (img.zoomTarget) {
          const slideWrapper = originalGallery.querySelector(
            `.t-slds__item[data-zoom-target="${img.zoomTarget}"]`,
          );
          if (slideWrapper) {
            hideElement(slideWrapper as HTMLElement);
          }
          // Скрываем миниатюру
          const thumb = originalGallery.querySelector(
            `.t-slds__thumbsbullet[data-zoom-target="${img.zoomTarget}"]`,
          );
          if (thumb) {
            hideElement(thumb as HTMLElement);
          }
        }
      } else {
        // Для десктопа скрываем img обертку
        if (img.element) {
          const wrapper = img.element.closest(
            ".t-store__prod-popup__imgwrapper, .t-store__prod-popup__gallery-column > div",
          );
          if (wrapper) {
            hideElement(wrapper as HTMLElement);
          }
        }
        // Скрываем миниатюру
        if (img.zoomTarget) {
          const thumb = originalGallery.querySelector(
            `.t-store__prod-popup__gallery-column [data-zoom-target="${img.zoomTarget}"]`,
          );
          if (thumb) {
            hideElement(thumb as HTMLElement);
          }
        }
      }
    }

    return !shouldExclude;
  });

  return filtered;
}
