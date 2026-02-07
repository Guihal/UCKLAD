import { createElement } from "../utils/createElement";
import { Tooltip } from "../utils/Tooltip";
import { Controller } from "../controllers/controller";

export function navBarGetter(controller: Controller) {
  const tooltipElement = createElement("div", {
    className: "tooltip filters__nav-bar_el",
  });

  const buttonElement = createElement("div", {
    className: "tooltip_btn",
    innerHTML: `<span>${controller.key}</span> <svg width="14" height="8" viewBox="0 0 14 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0.650391 0.649902L6.65039 6.6499L12.6504 0.649902" stroke="#141315" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  });

  const contentElement = createElement("div", {
    className: "tooltip__content",
  });

  tooltipElement.append(buttonElement, contentElement);

  // Создаем экземпляр тултипа
  new Tooltip(tooltipElement, buttonElement, contentElement);
  controller.nodes.navBar.navBarRightWrapper.append(tooltipElement);

  return {
    node: tooltipElement,
    content: contentElement,
  };
}
