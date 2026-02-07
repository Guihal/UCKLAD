import { createElement } from "../utils/createElement";
import { Tooltip } from "../utils/Tooltip";
import { Controller } from "../controllers/controller";

export function navBarLeftGetter(controller: Controller) {
  const tooltipElement = createElement("div", {
    className: "tooltip filters__nav-bar_el",
  });

  const buttonElement = createElement("div", {
    className: "tooltip_btn",
    innerHTML: `<span>Сортировка</span> <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M21.75 9.74951L16.5 4.49951L11.25 9.74951" stroke="#141315" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16.5 5V19" stroke="#141315" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M2.25 14.2495L7.5 19.4995L12.75 14.2495" stroke="#141315" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.5 19V4" stroke="#141315" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  });

  const contentElement = createElement("div", {
    className: "tooltip__content",
  });

  tooltipElement.append(buttonElement, contentElement);

  // Создаем экземпляр тултипа
  new Tooltip(tooltipElement, buttonElement, contentElement);
  controller.nodes.navBar.navBarLeftWrapper.append(tooltipElement);

  return {
    node: tooltipElement,
    content: contentElement,
  };
}
