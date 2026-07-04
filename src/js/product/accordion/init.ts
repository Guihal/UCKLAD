import { elementReady } from "../../utils/elementReady";
import { getTabsData } from "./getTabsData";
import { createAccordionItem } from "./createAccordion";
import { createAdditionalBlocks } from "./createAdditionalBlock";
import type { Product, ProductGallery } from "../types";

export async function initTabsAccordion(
  productData?: Product
): Promise<void> {
  // Ждем все критичные элементы ПАРАЛЛЕЛЬНО для скорости
  const [tabsContainer, infoContainer, productSnippet] = await Promise.all([
    elementReady("t-store__tabs"),
    elementReady("t-store__prod-popup__info"),
    elementReady("t-store__product-snippet"),
  ]);

  // Используем переданные данные продукта
  const productGallery: ProductGallery[] = productData?.gallery || [];

  // Получаем данные табов
  const tabsData = getTabsData(tabsContainer);

  // Фильтруем табы
  const regularTabs = tabsData.filter((tab) => !tab.isAdditional);
  const additionalTabs = tabsData.filter((tab) => tab.isAdditional);

  // Создаем аккордионы для обычных табов
  if (regularTabs.length > 0) {
    const accordionsContainer = document.createElement("div");
    accordionsContainer.className = "guihal-accordions";
    infoContainer.appendChild(accordionsContainer);

    regularTabs.forEach((tab, index) => {
      createAccordionItem(
        accordionsContainer,
        tab.cleanTitle,
        tab.content,
        index,
      );
    });
  }

  // Создаем дополнительные блоки для табов "Дополнительно"
  if (additionalTabs.length > 0) {
    createAdditionalBlocks(additionalTabs, productGallery, productSnippet);
  }

  // Скрываем оригинальные табы
  tabsContainer.style.cssText = `
    position: absolute !important;
    opacity: 0 !important;
    visibility: hidden !important;
    pointer-events: none !important;
    z-index: -9999 !important;
    width: 100% !important;
    height: 0 !important;
    overflow: hidden !important;
  `;
}
