import { createElement } from "../utils/createElement";
import { getElementByClassName } from "../utils/getElementByClassName";
import { TemplateEntity } from "./Template";

//https://static.tildacdn.com/tild6231-3963-4032-a261-613265626465/Vector_83.svg
export class Avialable extends TemplateEntity {
  activeClass = "active";
  tElementInput: HTMLInputElement | undefined;

  createNode() {
    const el = getElementByClassName(
      "t-checkbox",
      this.tElement,
    ) as HTMLInputElement;

    if (el) this.tElementInput = el;

    this.node = createElement("label", {
      className: "filter__avialable",
    });

    this.input = createElement("input", {
      type: "checkbox",
    });

    const text = createElement("div", {
      className: "filter__avialable_text",
      textContent: "В наличии",
    });

    const indicator = createElement("div", {
      className: "filter__avialable_indicator",
      innerHTML: '<div class="filter__avialable_indicator__wrapper"> </div>',
    });

    this.node.append(this.input, indicator, text);

    this.controller.content.append(this.node);
  }

  enableTEl = () => {
    if (!this.tElementInput) return;
    if (this.tElementInput.checked) return;
    this.tElement.click();
  };

  disableTEl = () => {
    if (!this.tElementInput) return;

    if (!this.tElementInput.checked) return;
    this.tElement.click();
  };

  syncNodeFromTEl = () => {
    if (!this.tElementInput) return;

    this.isChecked.value = this.tElementInput.checked;
  };

  syncTElFromNode(): void {
    if (this.isChecked.value) {
      this.enableTEl();
    } else {
      this.disableTEl();
    }
  }
}
