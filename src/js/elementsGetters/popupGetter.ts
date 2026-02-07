import { Controller } from "../controllers/controller";
import { Accordion } from "../utils/Accordion";
import { createElement } from "../utils/createElement";

export function popupGetter(controller: Controller) {
  const accordionElement = createElement("div", {
    className: "accordion",
  });

  const accordionBtn = createElement("div", {
    className: "accordion_btn",
    innerHTML: `<span>${controller.key}</span><div class="accordion_icon"></div>`,
  });

  const accordionContent = createElement("div", {
    className: "accordion__content",
  });

  const accordionInner = createElement("div", {
    className: "accordion__content-inner",
  });

  accordionElement.append(accordionBtn, accordionContent);
  accordionContent.append(accordionInner);

  controller.nodes.popup.popupContent.append(accordionElement);

  new Accordion({
    element: accordionElement,
    content: accordionContent,
    contentInner: accordionInner,
    btn: accordionBtn,
  });

  return {
    node: accordionElement,
    content: accordionInner,
  };
}
