import { debounce } from "ts-debounce";
import { getElementByClassName } from "../utils/getElementByClassName";

export function setHeaderHeight() {
  const header = getElementByClassName("uc-header");
  if (!header) {
    setTimeout(setHeaderHeight);
    return;
  }

  const artboard = header.querySelector(".t396__artboard");

  if (!artboard) {
    setTimeout(setHeaderHeight);
    return;
  }

  const setHeight = () => {
    document.documentElement.style.setProperty(
      "--header-height",
      `${artboard.getBoundingClientRect().height}px`,
    );
  };

  setHeight();

  let timeout = null;

  const setHeightDeb = () => {
    if (timeout === null) {
      setHeight();
    }

    clearTimeout(timeout);

    timeout = setTimeout(() => {
      timeout = null;
      setHeight();
    }, 100);
  };

  new ResizeObserver(setHeightDeb).observe(artboard);
}
