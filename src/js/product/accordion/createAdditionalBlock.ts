import type { TabData } from "./getTabsData";
import type { ProductGallery } from "../types";

function findImageByAlt(gallery: ProductGallery[], searchAlt: string): ProductGallery | null {
  for (const item of gallery) {
    const itemAlt = item.alt?.trim() || "";
    if (itemAlt === searchAlt) {
      return item;
    }
  }
  
  return null;
}

export function createAdditionalBlocks(
  additionalTabs: TabData[],
  productGallery: ProductGallery[],
  container: HTMLElement
): void {
  if (additionalTabs.length === 0) {
    return;
  }

  // Создаем ОДИН t-container для всех блоков
  const tContainer = document.createElement("div");
  tContainer.className = "t-container guihal-additional-wrapper-container";

  additionalTabs.forEach((tab, index) => {
    // Ищем изображение по полному alt (с префиксом "Дополнительно:")
    const searchAlt = tab.title.trim();
    const foundImage = findImageByAlt(productGallery, searchAlt);

    // Создаем элемент блока
    const element = document.createElement("div");
    element.className = "guihal-additional-element";
    element.setAttribute("data-additional-index", String(index));

    const wrapper = document.createElement("div");
    wrapper.className = "guihal-additional-wrapper";

    const textWrapper = document.createElement("div");
    textWrapper.className = "guihal-additional-text";

    // Заголовок
    const titleEl = document.createElement("div");
    titleEl.className = "guihal-additional-text__title";
    titleEl.textContent = tab.cleanTitle;

    // Контент
    const contentEl = document.createElement("div");
    contentEl.className = "guihal-additional-text__content";
    contentEl.innerHTML = tab.content;

    // Собираем текстовую часть
    textWrapper.appendChild(titleEl);
    textWrapper.appendChild(contentEl);
    wrapper.appendChild(textWrapper);

    // Изображение (если найдено)
    if (foundImage?.img) {
      const imageWrapper = document.createElement("div");
      imageWrapper.className = "guihal-additional-image";
      
      const img = document.createElement("img");
      img.src = foundImage.img;
      img.alt = tab.cleanTitle;
      
      imageWrapper.appendChild(img);
      wrapper.appendChild(imageWrapper);
    }

    // Собираем элемент
    element.appendChild(wrapper);
    tContainer.appendChild(element);
  });

  // Вставляем ОДИН t-container в конец
  container.appendChild(tContainer);
}
