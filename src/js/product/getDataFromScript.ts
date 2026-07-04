import { elementReady } from "../utils/elementReady";
import { getElementByTagName } from "../utils/getElementByTagName";
import type { Product } from "./types";
let cache: Product | null = null;

export const getDataFromScript = async (
  product: HTMLElement,
): Promise<Product | undefined> => {
  if (cache) return cache;
  const productParent = product.parentNode as HTMLElement;

  const getter = (selector: string) => {
    const el = getElementByTagName(selector, productParent) as HTMLElement;
    console.log(el);
    return el;
  };

  console.log(productParent);
  const script = await elementReady("script", productParent, getter);

  const content = script.textContent;
  if (content && content.includes("var product =")) {
    const match = content.match(/var product = (\{[\s\S]*?\});/);
    if (match) {
      cache = JSON.parse(match[1]);
      return cache;
    }
  }
};
