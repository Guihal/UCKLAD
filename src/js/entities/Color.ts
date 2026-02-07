import { createElement } from "../utils/createElement";
import { getElementByClassName } from "../utils/getElementByClassName";
import { Checkbox } from "./Checkbox";

export class Color extends Checkbox {
  isLightColor(color: string): boolean {
    const rgbMatch = color.match(/\d+/g);
    if (!rgbMatch || rgbMatch.length < 3) return false;

    const [r, g, b] = rgbMatch.map(Number);

    // Формула яркости (учитывает восприятие человеческим глазом)
    const brightness = (r * 299 + g * 184 + b * 114) / 1000;

    // Порог для светлого цвета
    return brightness > 130;
  }

  createNode() {
    this.node = createElement("label", {
      className: "filter__color",
    });

    this.input = createElement("input", {
      type: "checkbox",
    });

    const text = createElement("div", {
      className: "filter__color_text",
      textContent: this.tElement.textContent.trim(),
    });

    const indicator = createElement("div", {
      className: "filter__color_indicator",
    });

    const ind = getElementByClassName(
      "t-store__filter__checkmark_color",
      this.tElement,
    ) as HTMLElement;

    this.node.append(this.input, indicator, text);

    this.controller.content.append(this.node);

    if (!ind) return;
    const color = ind.style.backgroundColor;

    if (!color) return;

    this.node.style.setProperty("--bg", color);
    if (!color.includes("rgb")) return;

    const isLightColor = this.isLightColor(color);

    if (isLightColor) {
      this.node.classList.add("filter__color--light");
    }
  }
}
