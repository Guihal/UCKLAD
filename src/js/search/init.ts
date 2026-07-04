import { createElement } from "../utils/createElement";
import { Popup } from "../utils/Popup";
import { createCard } from "./createCard";
import { getProducts } from "./getProducts";
import { SearchMarkup } from "./render";

async function setPopularProducts(nodes: SearchMarkup) {
  const res = await getProducts({
    storepartuid: "698617054452",
  });

  res.products.forEach((product) => {
    const card = createCard(product);
    nodes.popularProducts.append(card);
  });
}

function setPopularCategories(nodes: SearchMarkup) {
  // @ts-ignore
  const categories = window.popularCategories as string[];

  categories.forEach((cat) => {
    const node = createElement("div", {
      className: "search__category",
      textContent: cat,
    });

    node.addEventListener("click", () => {
      nodes.input.value = cat;

      const event = new Event("input");

      nodes.input.dispatchEvent(event);
    });

    nodes.popularCategories.append(node);
  });
}

export async function init(nodes: SearchMarkup) {
  setPopularCategories(nodes);
  setPopularProducts(nodes);
  new Popup({
    element: nodes.popup,
  });
}
