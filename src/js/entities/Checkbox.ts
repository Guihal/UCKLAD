import { createElement } from "../utils/createElement";
import { TemplateEntity } from "./Template";

//https://static.tildacdn.com/tild6231-3963-4032-a261-613265626465/Vector_83.svg
export class Checkbox extends TemplateEntity {
  tElement: HTMLElement;
  node: HTMLElement;
  activeClass = "active";
  defClassName = "t-store__filter__checkbox";

  createNode() {
    this.node = createElement("label", {
      className: "filter__checkbox",
    });

    this.input = createElement("input", {
      type: "checkbox",
    });

    const text = createElement("div", {
      className: "filter__checkbox_text",
      textContent: this.text,
    });

    const indicator = createElement("div", {
      className: "filter__checkbox_indicator",
      innerHTML: `<svg width="9" height="7" viewBox="0 0 9 7" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8.49247 0.438682L2.99245 5.57204L0.425781 3.00537" stroke="" stroke-width="1.2" stroke-linejoin="round"/>
      </svg>
`,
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
