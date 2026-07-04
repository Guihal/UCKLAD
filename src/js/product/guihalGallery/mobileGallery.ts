import { setupLazyLoadingObserver } from "./lazyLoading";
import { CUSTOM_GALLERY_CLASS } from "./types";
import type { GalleryImage } from "./types";

let currentSlide = 0;
let totalSlides = 0;
let originalThumbs: Element[] | null = null;

export function createMobileGallery(
  customGallery: HTMLElement,
  imageData: GalleryImage[],
  originalGallery?: HTMLElement,
): void {
  if (imageData.length === 0) {
    return;
  }

  totalSlides = imageData.length;
  currentSlide = 0;

  // Сохраняем ссылку на оригинальные thumbs для синхронизации
  if (originalGallery) {
    originalThumbs = Array.from(
      originalGallery.querySelectorAll(".t-slds__thumbsbullet"),
    );
  }

  // Очищаем галерею
  customGallery.innerHTML = "";

  // Создаем слайдер контейнер
  const slider = document.createElement("div");
  slider.className = `${CUSTOM_GALLERY_CLASS}__slider`;

  // Создаем слайды
  imageData.forEach((data, index) => {
    const slide = document.createElement("div");
    slide.className = `${CUSTOM_GALLERY_CLASS}__item ${index === 0 ? `${CUSTOM_GALLERY_CLASS}__item--active` : ""}`;
    slide.setAttribute("data-slide-index", String(index));
    slide.setAttribute("data-zoom-target", data.zoomTarget);

    const img = document.createElement("img");
    img.src = data.src;
    img.className = `${CUSTOM_GALLERY_CLASS}__image`;
    img.setAttribute("data-original-src", data.originalSrc);
    img.setAttribute("data-zoom-url", data.zoomUrl);
    img.setAttribute("data-zoom-target", data.zoomTarget);

    slide.addEventListener("click", () => {
      console.log("click");
      data.element?.click();
    });

    setupLazyLoadingObserver(data.element, img);
    slide.appendChild(img);
    slider.appendChild(slide);
  });

  // Создаем пагинацию
  const pagination = document.createElement("div");
  pagination.className = `${CUSTOM_GALLERY_CLASS}__pagination`;

  imageData.forEach((_, index) => {
    const dot = document.createElement("div");
    dot.className = `${CUSTOM_GALLERY_CLASS}__pagination-dot ${index === 0 ? `${CUSTOM_GALLERY_CLASS}__pagination-dot--active` : ""}`;
    dot.setAttribute("data-slide-index", String(index));

    // Клик по точке переключает слайд
    dot.addEventListener("click", () => {
      goToSlide(index, slider, pagination);
    });

    pagination.appendChild(dot);
  });

  // Добавляем свайп для мобильных
  setupSwipe(slider);

  // Собираем структуру
  customGallery.appendChild(slider);
  customGallery.appendChild(pagination);
}

function goToSlide(
  index: number,
  slider: HTMLElement,
  pagination: HTMLElement,
): void {
  if (index < 0 || index >= totalSlides) return;

  currentSlide = index;

  // Обновляем активный слайд
  const slides = slider.querySelectorAll(`.${CUSTOM_GALLERY_CLASS}__item`);
  const activeSlide = slides[index] as HTMLElement;

  slides.forEach((slide) => {
    slide.classList.remove(`${CUSTOM_GALLERY_CLASS}__item--active`);
  });
  activeSlide.classList.add(`${CUSTOM_GALLERY_CLASS}__item--active`);

  // Обновляем активную точку
  const dots = pagination.querySelectorAll(
    `.${CUSTOM_GALLERY_CLASS}__pagination-dot`,
  );
  const activeDot = dots[index] as HTMLElement;

  dots.forEach((dot) => {
    dot.classList.remove(`${CUSTOM_GALLERY_CLASS}__pagination-dot--active`);
  });
  activeDot.classList.add(`${CUSTOM_GALLERY_CLASS}__pagination-dot--active`);

  // Кликаем на оригинальный thumbsbullet Tilda по data-zoom-target
  if (originalThumbs && originalThumbs.length > 0) {
    const currentSlide = slider.querySelectorAll(
      `.${CUSTOM_GALLERY_CLASS}__item`,
    )[index];
    if (currentSlide) {
      const zoomTarget = currentSlide.getAttribute("data-zoom-target");
      if (zoomTarget) {
        const targetThumb = Array.from(originalThumbs).find(
          (thumb) => thumb.getAttribute("data-zoom-target") === zoomTarget,
        ) as HTMLElement;
        if (targetThumb) {
          targetThumb.click();
        }
      }
    }
  }
}

function setupSwipe(slider: HTMLElement): void {
  let startX = 0;
  let endX = 0;

  slider.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
    },
    { passive: true },
  );

  slider.addEventListener(
    "touchend",
    (e) => {
      endX = e.changedTouches[0].clientX;
      handleSwipe(startX, endX, slider);
    },
    { passive: true },
  );
}

function handleSwipe(startX: number, endX: number, slider: HTMLElement): void {
  const threshold = 50;
  const diff = startX - endX;

  const pagination = slider.parentElement?.querySelector(
    `.${CUSTOM_GALLERY_CLASS}__pagination`,
  ) as HTMLElement;
  if (!pagination) return;

  if (Math.abs(diff) > threshold) {
    if (diff > 0 && currentSlide < totalSlides - 1) {
      // Свайп влево - следующий слайд
      goToSlide(currentSlide + 1, slider, pagination);
    } else if (diff < 0 && currentSlide > 0) {
      // Свайп вправо - предыдущий слайд
      goToSlide(currentSlide - 1, slider, pagination);
    }
  }
}

// Функция для повторной синхронизации мобильной галереи
export function updateMobileGallery(
  customGallery: HTMLElement,
  imageData: GalleryImage[],
): void {
  // Сохраняем текущий слайд
  const currentIndex = currentSlide;

  // Пересоздаем галерею
  createMobileGallery(customGallery, imageData);

  // Восстанавливаем позицию (если возможно)
  if (currentIndex < imageData.length) {
    const slider = customGallery.querySelector(
      `.${CUSTOM_GALLERY_CLASS}__slider`,
    ) as HTMLElement;
    const pagination = customGallery.querySelector(
      `.${CUSTOM_GALLERY_CLASS}__pagination`,
    ) as HTMLElement;
    if (slider && pagination) {
      goToSlide(currentIndex, slider, pagination);
    }
  }
}
