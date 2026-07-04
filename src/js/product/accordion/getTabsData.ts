export type TabData = {
  title: string;
  cleanTitle: string; // Название без "Дополнительно:"
  content: string;
  isAdditional: boolean;
};

export function getTabsData(tabsContainer: HTMLElement): TabData[] {
  const tabs: TabData[] = [];
  const tabElements = tabsContainer.querySelectorAll(".t-store__tabs__item");

  tabElements.forEach((tabEl) => {
    const titleEl = tabEl.querySelector(".t-store__tabs__item-title");
    const fullTitle = titleEl?.textContent?.trim() || "";
    const dataTitle = tabEl.getAttribute("data-tab-title") || "";
    
    // Проверяем, является ли таб "Дополнительно"
    const isAdditional = fullTitle.startsWith("Дополнительно:") || dataTitle.startsWith("Дополнительно:");
    
    // Убираем префикс "Дополнительно:" для чистого названия
    const cleanTitle = isAdditional 
      ? fullTitle.replace(/^Дополнительно:\s*/, "")
      : fullTitle;
    
    const contentEl = tabEl.querySelector(".t-store__tabs__content");
    const content = contentEl?.innerHTML || "";

    tabs.push({
      title: fullTitle,
      cleanTitle,
      content,
      isAdditional,
    });
  });

  return tabs;
}
