import {
  disconnectLazyLoadingObserver,
  setupLazyLoadingObserver,
} from "./lazyLoading";
import { CUSTOM_GALLERY_CLASS } from "./types";
import type { GalleryImage } from "./types";

export function syncImages(
  customGallery: HTMLElement,
  imageData: GalleryImage[],
): void {
  if (imageData.length === 0) {
    return;
  }

  console.log(imageData);
  disconnectLazyLoadingObserver();

  customGallery.innerHTML = "";

  imageData.forEach((data, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = `${CUSTOM_GALLERY_CLASS}__item`;
    wrapper.setAttribute("data-zoom-target", data.zoomTarget);
    wrapper.setAttribute("data-index", String(index));
    const img = document.createElement("img");
    img.src = data.src;
    img.className = `${CUSTOM_GALLERY_CLASS}__image`;
    img.setAttribute("data-original-src", data.originalSrc);
    img.setAttribute("data-zoom-url", data.zoomUrl);
    img.setAttribute("data-zoom-target", data.zoomTarget);
    img.setAttribute("data-index", String(index));

    wrapper.appendChild(img);
    setupLazyLoadingObserver(data.element, img);

    wrapper.addEventListener("click", () => {
      console.log("click");
      data.element?.click();
    });

    customGallery.appendChild(wrapper);
  });
}
