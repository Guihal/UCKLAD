import { DESKTOP_IMAGE_SELECTOR, MOBILE_IMAGE_SELECTOR } from "./types";
import type { GalleryImage } from "./types";

export function getBackgroundImageUrl(element: Element): string {
  const style = window.getComputedStyle(element);
  const bgImage = style.backgroundImage;

  if (bgImage && bgImage !== "none") {
    const url = bgImage.replace(/url\(["']?/, "").replace(/["']?\)$/, "");
    return url;
  }

  return "";
}

export function isMobileGallery(gallery: Element): boolean {
  const firstChild = gallery.firstElementChild;
  const isMobile = firstChild?.classList.contains("t-slds") || false;
  return isMobile;
}

export function extractImagesFromDesktop(gallery: Element): GalleryImage[] {
  const images = Array.from(
    gallery.getElementsByClassName(DESKTOP_IMAGE_SELECTOR),
  ) as HTMLElement[];

  const imageData: GalleryImage[] = [];

  images.forEach((img) => {
    const src = img.getAttribute("src") || "";
    const originalSrc = img.getAttribute("data-original") || "";
    const zoomUrl = img.getAttribute("data-img-zoom-url") || "";
    const zoomTarget = img.getAttribute("data-zoom-target") || "";

    imageData.push({
      src,
      originalSrc,
      zoomUrl,
      zoomTarget,
      element: img as HTMLElement,
    });
  });

  return imageData;
}

export function extractImagesFromMobile(gallery: Element): GalleryImage[] {
  const images = gallery.querySelectorAll(MOBILE_IMAGE_SELECTOR);
  const imageData: GalleryImage[] = [];

  images.forEach((img, index) => {
    const originalSrc = img.getAttribute("data-original") || "";
    const imgWrapper = img.closest(".t-slds__imgwrapper");
    const zoomUrl = imgWrapper?.getAttribute("data-img-zoom-url") || "";
    const zoomTarget =
      imgWrapper?.getAttribute("data-zoom-target") || String(index + 1);
    const bgUrl = getBackgroundImageUrl(img);
    const src = bgUrl || originalSrc;

    if (src || originalSrc) {
      imageData.push({
        src,
        originalSrc,
        zoomUrl,
        zoomTarget,
        element: (img.closest(".t-slds__item") || img) as HTMLElement,
      });
    }
  });

  return imageData;
}
