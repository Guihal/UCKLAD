import { elementReady } from "../utils/elementReady";

export async function openPopup(catalog: HTMLElement) {
  // @ts-ignore
  const textSize = window.textSize || "Индивидуальный размер";
  const indSize = (
    await elementReady(
      `.js-product-edition-option .t-product__option-input_buttons[value="${textSize}"]`,
      catalog,
      (selector) => {
        const el = catalog.querySelector(selector) as HTMLElement;
        return el;
      },
    )
  ).parentNode as HTMLElement;
  const btn = (await elementReady(
    "t-store__prod-popup__btn",
  )) as HTMLLinkElement;
  console.log(btn, indSize);
  const popupOpenUrl = "#popup:yoursize";
  const startUrl = btn.href.replace(location.origin + location.pathname, "");

  const callback = () => {
    if (indSize.classList.contains("t-product__option-item_active")) {
      btn.href = popupOpenUrl;
    } else {
      btn.href = startUrl;
    }
  };

  callback();
  const observer = new MutationObserver(callback);

  observer.observe(indSize, {
    attributes: true,
    attributeFilter: ["class"],
  });
}
