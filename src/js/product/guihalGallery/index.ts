import { elementReady, clearElementCache } from "../../utils/elementReady";
import { createElement } from "../../utils/createElement";
import { ORIGINAL_GALLERY_SELECTOR, CUSTOM_GALLERY_CLASS } from "./types";
import {
  isMobileGallery,
  extractImagesFromDesktop,
  extractImagesFromMobile,
} from "./utils";
import { syncImages } from "./sync";
import { createMobileGallery } from "./mobileGallery";
import { setupMutationObserver } from "./observer";
import { setupClickHandler } from "./clickHandler";
import { setupLazyLoadingObserver } from "./lazyLoading";
import { filterAdditionalImages } from "./filter";
import { ProductGallery } from "../types";

export async function initGuihalGallery(
  productGallery?: ProductGallery[],
): Promise<void> {
  const originalGallery = await elementReady(ORIGINAL_GALLERY_SELECTOR);

  let isMobile = isMobileGallery(originalGallery);

  // Даем Tilda время загрузить изображения, потом скрываем галерею

  originalGallery.style.cssText = `
      position: absolute !important;
      opacity: 0 !important;
      visibility: hidden !important;
      pointer-events: none !important;
      z-index: -9999 !important;
      width: 100% !important;
      height: auto !important;
      top: 0 !important;
      left: 0 !important;
    `;

  // Создаем кастомную галерею
  const customGallery = createElement("div", {
    className: CUSTOM_GALLERY_CLASS,
  });

  const parentNode = originalGallery.parentNode;
  parentNode!.insertBefore(customGallery, originalGallery.nextSibling);
  console.log(originalGallery);
  // Функция синхронизации
  const doSync = () => {
    const currentIsMobile = isMobileGallery(originalGallery);

    let imageData = currentIsMobile
      ? extractImagesFromMobile(originalGallery)
      : extractImagesFromDesktop(originalGallery);

    // Фильтруем изображения, помеченные как "Дополнительно:"
    imageData = filterAdditionalImages(
      imageData,
      productGallery,
      originalGallery,
      currentIsMobile,
    );

    // Очищаем и заполняем галерею
    if (currentIsMobile) {
      createMobileGallery(customGallery, imageData, originalGallery);
    } else {
      syncImages(customGallery, imageData);
    }
  };

  // Функция настройки lazy loading
  const setupLazyLoadingForAll = () => {
    if (isMobile) {
      const originalImages = originalGallery.querySelectorAll(
        ".t-slds__item .t-slds__bgimg",
      );
      const customImages = customGallery.querySelectorAll(
        `.${CUSTOM_GALLERY_CLASS}__image`,
      );

      originalImages.forEach((origImg, index) => {
        const customImg = customImages[index] as HTMLImageElement;
        if (customImg) {
          const zoomTarget =
            origImg
              .closest(".t-slds__imgwrapper")
              ?.getAttribute("data-zoom-target") || String(index + 1);

          const customZoomTarget = customImg.getAttribute("data-zoom-target");
          if (zoomTarget === customZoomTarget) {
            setupLazyLoadingObserver(origImg, customImg);
          } else {
            const matchingCustom = customGallery.querySelector(
              `img[data-zoom-target="${zoomTarget}"]`,
            ) as HTMLImageElement;
            if (matchingCustom) {
              setupLazyLoadingObserver(origImg, matchingCustom);
            }
          }
        }
      });
    } else {
      const originalImages = originalGallery.querySelectorAll(
        ".t-store__prod-popup__wrapper img",
      );
      const customImages = customGallery.querySelectorAll(
        `.${CUSTOM_GALLERY_CLASS}__image`,
      );

      originalImages.forEach((origImg, index) => {
        const zoomTarget =
          origImg.getAttribute("data-zoom-target") || String(index + 1);
        const customImg = customGallery.querySelector(
          `img[data-zoom-target="${zoomTarget}"]`,
        ) as HTMLImageElement;

        if (customImg) {
          setupLazyLoadingObserver(origImg, customImg);
        } else {
          const fallbackImg = customImages[index] as HTMLImageElement;
          if (fallbackImg) {
            setupLazyLoadingObserver(origImg, fallbackImg);
          }
        }
      });
    }
  };

  // Первоначальная синхронизация
  doSync();

  // Настраиваем lazy loading
  setupLazyLoadingForAll();

  // Настраиваем observer для оригинальной галереи (источник правды)
  setupMutationObserver(originalGallery, isMobile, () => {
    doSync();
    setupLazyLoadingForAll();
  });

  // Настраиваем клики
  setupClickHandler(customGallery, originalGallery, isMobile);
}
