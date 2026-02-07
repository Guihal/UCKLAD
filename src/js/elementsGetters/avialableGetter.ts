import { createElement } from "../utils/createElement";
import { Avialable } from "../entities/Avialable";
import { Controller } from "../controllers/controller";

export const avialableGetter =
  (place: HTMLElement) => (controller: Controller) => {
    // Создаем элемент "В наличии" с одинаковыми content и node
    const element = createElement("div", {
      className: "filters__nav-bar_el filter__avialable",
    });

    place.prepend(element);

    return {
      node: element,
      content: element,
    };
  };
