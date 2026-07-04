import { Accordion } from "../../utils/Accordion";

export function createAccordionItem(
  container: HTMLElement,
  title: string,
  content: string,
  index: number
): Accordion {
  // Создаем структуру аккордиона
  const accordionEl = document.createElement("div");
  accordionEl.className = "accordion";
  accordionEl.setAttribute("data-accordion-index", String(index));

  const btnEl = document.createElement("div");
  btnEl.className = "accordion_btn";
  btnEl.innerHTML = `<span>${title}</span><div class="accordion_icon"></div>`;

  const contentEl = document.createElement("div");
  contentEl.className = "accordion__content";

  const contentInnerEl = document.createElement("div");
  contentInnerEl.className = "accordion__content-inner";
  contentInnerEl.innerHTML = content;

  // Собираем структуру
  accordionEl.appendChild(btnEl);
  accordionEl.appendChild(contentEl);
  contentEl.appendChild(contentInnerEl);

  // Вставляем в контейнер
  container.appendChild(accordionEl);

  // Создаем экземпляр Accordion
  return new Accordion({
    element: accordionEl,
    btn: btnEl,
    content: contentEl,
    contentInner: contentInnerEl,
    id: "product-tabs",
  });
}
