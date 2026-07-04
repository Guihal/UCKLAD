import { elementReady } from "../utils/elementReady";
import { getDataFromScript } from "./getDataFromScript";

async function createMark(product: HTMLElement) {
  const data = await getDataFromScript(product);
  if (!data.mark) return;
  const mark = Object.assign(document.createElement("div"), {
    className: "t-store__card__mark-wrapper",
    innerHTML: `<div class="t-store__card__mark" style="color:var(--uc-color-color-qq3re,#141315);background-color:var(--uc-color-color-n7RT9IjWO,#ffffff);">${data.mark}</div>`,
  });

  const head = await elementReady(
    "t-store__prod-popup__title-wrapper",
    product,
  );

  head.prepend(mark);
}

async function wishlist(product: HTMLElement) {
  const wishBtn = await elementReady("t1002__addBtn", product);
  console.log(wishBtn);
  const title = await elementReady("js-store-prod-name");
  wishBtn.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 20C16.0387 17.1944 21 13.0858 21 8.71405C21 6.11055 18.9648 4 16.4543 4C15.2487 4 14.0925 4.49666 13.24 5.38071L12 6.66667L10.76 5.38071C9.90749 4.49666 8.75128 4 7.54569 4C5.03517 4 3 6.11055 3 8.71405C3 13.0858 7.96125 17.1944 12 20Z" stroke="#141315" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  title.append(wishBtn);
}

export async function head(product: HTMLElement) {
  createMark(product);
  wishlist(product);
}
