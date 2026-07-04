import { CUSTOM_GALLERY_CLASS } from "./types";

export function setupClickHandler(
  customGallery: HTMLElement,
  originalGallery: Element,
  isMobile: boolean,
): void {
  customGallery.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const item = target.closest(`.${CUSTOM_GALLERY_CLASS}__item`);

    if (!item) return;

    const zoomTarget = item.getAttribute("data-zoom-target");
    if (!zoomTarget) return;

    if (isMobile) {
      const imgWrappers = originalGallery.querySelectorAll(".t-slds__imgwrapper");
      const targetWrapper = Array.from(imgWrappers).find(
        (wrapper) => wrapper.getAttribute("data-zoom-target") === zoomTarget,
      ) as HTMLElement;

      targetWrapper?.click();
    } else {
      const originalImg = originalGallery.querySelector(
        `img[data-zoom-target="${zoomTarget}"]`,
      ) as HTMLElement;

      originalImg?.click();
    }
  });
}
