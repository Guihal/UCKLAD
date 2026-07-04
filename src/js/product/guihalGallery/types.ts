// Селекторы для поиска через getElementByClassName (только классы, без точек)
export const ORIGINAL_GALLERY_SELECTOR = "t-store__prod-popup__slider";
export const CUSTOM_GALLERY_CLASS = "guihal_gallery";

// Селекторы для querySelector (может содержать точки и комбинации)
export const GALLERY_COLUMN_SELECTOR = ".t-store__prod-popup__gallery-column";
export const DESKTOP_IMAGE_SELECTOR = "t-store__prod-popup__columns";
export const MOBILE_SLIDER_SELECTOR = ".t-slds";
export const MOBILE_IMAGE_SELECTOR = ".t-slds__item .t-slds__bgimg";

export interface GalleryImage {
  src: string;
  originalSrc: string;
  zoomUrl: string;
  zoomTarget: string;
  element?: HTMLElement;
}
