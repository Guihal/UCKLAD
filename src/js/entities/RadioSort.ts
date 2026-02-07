import { createElement } from "../utils/createElement";
import { TemplateEntity } from "./Template";
import { Controller } from "../controllers/controller";

export class RadioSort extends TemplateEntity {
  defClassName = "t-store__sort-select";

  isChecked = {
    value: false,
  };

  skipEventHandler = true;

  constructor(
    tElement: HTMLElement,
    controller: Controller,
    allEntities: TemplateEntity[],
  ) {
    super(tElement, controller, allEntities);
  }

  initClear = () => {};
  stateChangeClear = () => {};
  onChange = () => {};

  createNode() {
    this.node = this.controller.content;

    const select = this.tElement as HTMLSelectElement;
    const options = Array.from(select.options);
    const selectedValue = select.value;

    options.forEach((option, n) => {
      const value = option.value;
      const optionText = option.textContent || "";

      const label = createElement("label", {
        className: "filter__radio-sort_item",
      });

      const input = createElement("input", {
        type: "radio",
        name: "sort",
        value: value,
      });

      const indicator = createElement("div", {
        className: "filter__radio-sort_item_indicator",
      });

      if (value === selectedValue) {
        input.checked = true;
        this.input = input;
      } else if (n === 0 && !this.input) {
        this.input = input;
      }

      const text = createElement("div", {
        className: "filter__radio-sort_text",
        textContent: optionText,
      });

      label.append(input, indicator, text);
      this.node.append(label);
    });

    // this.controller.content.append(this.node);
  }

  enableTEl = (val: string) => {
    setTimeout(() => {
      const select = this.tElement as HTMLSelectElement;
      select.value = val;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
  };

  syncNodeFromTEl = () => {
    const select = this.tElement as HTMLSelectElement;
    const val = select.value;
    this.node
      .querySelectorAll<HTMLInputElement>('input[name="sort"]')
      .forEach((input) => {
        input.checked = input.value === val;
      });
  };

  syncTElFromNode(): void {
    const checkedInput = this.node.querySelector<HTMLInputElement>(
      'input[name="sort"]:checked',
    );
    if (checkedInput) {
      this.enableTEl(checkedInput.value);
    }
  }

  addEvent() {
    this.node
      .querySelectorAll<HTMLInputElement>('input[name="sort"]')
      .forEach((input) => {
        input.addEventListener("change", (ev) => {
          ev.preventDefault();
          const checked =
            this.node.querySelector<HTMLInputElement>("input:checked");

          this.isChecked.value = checked !== null;
          if (this.isChecked.value) {
            this.enableTEl(checked.value);
          }
        });
      });
  }
}
