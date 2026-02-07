import { createElement } from "../utils/createElement";
import { Popup } from "../utils/Popup";

function createPopupHtml(catalog: HTMLDivElement, id: string) {
  const mainNode = createElement("div", {
    className: "popup catalog_filter",
    id,
  });

  const popupInner = createElement("div", {
    className: "popup__inner",
  });

  mainNode.append(popupInner);

  const popupWrapper = createElement("div", {
    className: "popup__wrapper",
  });

  popupInner.append(popupWrapper);

  const popupContent = createElement("div", {
    className: "popup__content",
  });

  const head = createElement("div", {
    className: "popup__head",
    innerHTML: `<span class="popup__title">Фильтры</span> <a class="popup__close" href="#${id}"></a>`,
  });

  popupWrapper.append(head);

  popupWrapper.append(popupContent);

  const footer = createElement("div", {
    className: "popup__footer",
    innerHTML: `<button class="popup__clear">Очистить</button>`,
  });

  popupWrapper.append(footer);
  return { mainNode, popupWrapper, popupInner, footer, popupContent };
}

export function createPopup(catalog: HTMLDivElement) {
  const idNode = catalog.closest(".t-rec");
  if (!idNode) return null;

  const id = `${idNode.id}-popup`;

  const popupCreateRes = createPopupHtml(catalog, id);
  catalog.append(popupCreateRes.mainNode);

  const popup = new Popup({
    element: popupCreateRes.mainNode,
  });

  const nodes = {
    ...popupCreateRes,
  };

  return { id, nodes, popup };
}
