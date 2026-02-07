import { getElementByClassName } from "../utils/getElementByClassName";

export function setFiltersPadding(catalog: HTMLDivElement) {
  const wrapper = getElementByClassName("t951__cont-wrapper", catalog);
  if (!wrapper) return;
  const callback = () => {
    const bounds = wrapper.getBoundingClientRect();
    catalog.style.setProperty("--wrapper-padding", `${bounds.left}px`);
  };

  callback();
  const observer = new ResizeObserver(callback);
  observer.observe(wrapper);
}
