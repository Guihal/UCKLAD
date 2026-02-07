import { createElement } from "../utils/createElement";
import { TemplateEntity } from "./Template";

export class Radio extends TemplateEntity {
  activeClass = "active";
  defClassName = "t-store__filter__radio";

  createNode() {
    this.node = createElement("label", {
      className: "filter__radio-sort_item",
    });

    this.input = createElement("input", {
      type: "radio",
      name: "filters",
    });

    const text = createElement("div", {
      className: "filter__radio-sort_text",
      textContent: this.text,
    });

    const indicator = createElement("div", {
      className: "filter__radio-sort_item_indicator",
    });

    this.node.append(this.input, indicator, text);
    this.controller.content.append(this.node);
  }

  enableTEl = () => {
    if (this.tElement.classList.contains(this.activeClass)) return;
    this.tElement.click();
  };

  disableTEl = () => {
    if (!this.tElement.classList.contains(this.activeClass)) return;
    this.tElement.click();
  };

  syncNodeFromTEl = () => {
    const boolState = this.tElement.classList.contains(this.activeClass);
    this.isChecked.value = boolState;
  };

  syncTElFromNode(): void {
    if (this.isChecked.value) {
      this.enableTEl();
    } else {
      this.disableTEl();
    }
  }
}