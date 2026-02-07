import IMask, { FactoryArg, InputMask } from "imask";
import { createElement } from "../utils/createElement";
import { getElementByClassName } from "../utils/getElementByClassName";
import { Checkbox } from "./Checkbox";
import { TemplateEntity } from "./Template";
import { PriceController } from "../controllers/PriceController";

export class PriceInputEntity extends TemplateEntity {
  mask: InputMask;
  isMin: boolean;
  controller: PriceController;
  originalValue: string;
  clearElementText: HTMLSpanElement;
  bladeValue: number = 0;

  constructor(
    tElement: HTMLElement,
    controller: PriceController,
    allEntities: TemplateEntity[],
    isMin: boolean = true,
  ) {
    super(tElement, controller, allEntities);
    this.isMin = isMin;
    this.setupMask();
    this.initClear();
    this.setupMask();
    this.stateChangeClear();

    // Устанавливаем оригинальное значение для сравнения
    const defaultValue = this.getDefaultValue();
    this.originalValue = defaultValue;
  }

  createNode() {
    // Получаем минимальное и максимальное значение из data-атрибутов tElement
    const defaultValue = this.getDefaultValue();

    this.node = createElement("input", {
      type: "text",
      className: `filters__price-input ${this.isMin ? "filters__price-input_min" : "filters__price-input_max"}`,
      value: defaultValue,
    });

    this.input = this.node as HTMLInputElement;

    // Добавляем input в соответствующий wrapper в контроллере
    this.appendToBottomWrapper();

    // Устанавливаем маску для отображения чисел с пробелами (например, 1 000 000)
  }

  private getDefaultValue(): string {
    // Получаем значение из соответствующего range элемента Tilda
    const tildaRange = this.isMin
      ? this.controller.inputs.tElement.minRange
      : this.controller.inputs.tElement.maxRange;

    if (tildaRange) {
      // Форматируем значение вручную, как это делает маска
      const numValue = parseInt(tildaRange.value) || 0;
      return (
        (this.isMin ? "от " : "до ") + numValue.toLocaleString("ru-RU") + " ₽"
      );
    }

    return this.isMin ? "от 0 ₽" : "до 0 ₽";
  }

  private appendToBottomWrapper() {
    if (this.isMin) {
      this.controller.bottomWrapper.appendChild(this.node);
    } else {
      this.controller.bottomWrapper.appendChild(this.node);
    }
  }

  setupMask() {
    // Сохраняем значение isMin в переменную, чтобы избежать проблем с контекстом
    const isMin = this.isMin;
    const bladeValue = this.bladeValue;
    if (this.mask) {
      this.mask.destroy();
    }
    // Создаем маску для чисел с форматом "от/до {число} ₽"
    this.mask = IMask(this.input, {
      mask: `${isMin ? "от" : "до"} num ₽`,
      blocks: {
        num: {
          mask: Number,
          thousandsSeparator: " ",
          scale: 0,
          signed: false,
          [isMin ? "min" : "max"]: bladeValue,
        },
      },
    });

    // Устанавливаем начальное значение
    const tildaRange = this.isMin
      ? this.controller.inputs.tElement.minRange
      : this.controller.inputs.tElement.maxRange;

    if (tildaRange) {
      this.mask.unmaskedValue = tildaRange.value;
    }
  }

  /**
   * Инициализирует элемент для очистки фильтра
   */
  initClear = () => {
    // Создаем элемент кнопки очистки
    this.clearElement = createElement("div", {
      className: "filters__clear_btn",
      innerHTML: `<span>${(this.isMin ? "от " : "до ") + this.getValue()} ₽</span><svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6L12 12" stroke="#141315" stroke-width="1.3"/><path d="M12 6L6 12" stroke="#141315" stroke-width="1.3"/></svg>`,
    });

    this.setBladeValue();

    this.clearElementText = this.clearElement.querySelector("span");
    console.log(`${(this.isMin ? "от " : "до ") + this.getValue()}`);

    // Добавляем обработчик клика для сброса состояния
    this.clearElement.addEventListener("click", this.reset);
  };

  /**
   * Обновляет состояние элемента очистки в зависимости от значения цены
   */

  setBladeValue = () => {
    const key = this.isMin ? "min" : "max";

    const el = this.tElement.querySelector(
      `input[data-${key}-val]`,
    ) as HTMLInputElement;

    if (!el) return;

    const val = el.dataset[key + "Val"];
    console.log(val);
    if (!val) return;

    this.bladeValue = parseInt(val);
  };

  isBladeValue = () =>
    this.bladeValue === parseInt(this.getOriginalUnmaskedValue());

  stateChangeClear = () => {
    console.log(this.bladeValue, parseInt(this.getOriginalUnmaskedValue()));
    this.clearElementText.textContent = this.input.value;

    if (this.isBladeValue()) {
      if (!this.clearElement.parentNode) return;
      this.clearElement.remove();
    } else {
      if (this.clearElement.parentNode) return;
      if (this.isMin) {
        this.controller.clear.content.prepend(this.clearElement);
      } else {
        this.controller.clear.content.append(this.clearElement);
      }
    }
  };

  /**
   * Получает оригинальное значение без маски
   */
  getOriginalUnmaskedValue(): string {
    const tildaRange = this.isMin
      ? this.controller.inputs.tElement.minRange
      : this.controller.inputs.tElement.maxRange;

    if (tildaRange) {
      return tildaRange.value;
    }
    return "0";
  }

  /**
   * Проверяет, изменилось ли значение по сравнению с оригинальным
   */
  isValueChanged(): boolean {
    return this.getValue() !== this.getOriginalUnmaskedValue();
  }

  addEvent() {
    this.input.addEventListener(
      "input",
      () => {
        // Проверяем, чтобы значения не пересекались
        this.validateInputValue();

        // Синхронизируем с соответствующим PriceRange
        this.syncWithPriceRange();

        // Обновляем значение в Tilda range элементе
        this.syncTElFromNode();

        // Синхронизируем все компоненты
        this.controller.syncAll();

        // Обновляем z-index ползунков
        this.controller.updateRangeZIndex();

        // Обновляем состояние элемента очистки
        this.stateChangeClear();
      },
      {
        passive: true,
      },
    );
  }

  private validateInputValue() {
    if (!this.isMin) {
      // Если это максимальное значение, оно не должно быть меньше минимального
      const minRangeValue = parseInt(
        this.controller.inputs.tElement.minRange.value,
      );
      const currentVal = parseInt(this.mask.unmaskedValue);

      if (currentVal <= minRangeValue) {
        // Устанавливаем значение на 1 больше минимального
        const correctedValue = (minRangeValue + 1).toString();
        this.mask.unmaskedValue = correctedValue;
      }
    } else {
      // Если это минимальное значение, оно не должно превышать максимальное
      const maxRangeValue = parseInt(
        this.controller.inputs.tElement.maxRange.value,
      );
      const currentVal = parseInt(this.mask.unmaskedValue);

      if (currentVal >= maxRangeValue) {
        // Устанавливаем значение на 1 меньше максимального
        const correctedValue = (maxRangeValue - 1).toString();
        this.mask.unmaskedValue = correctedValue;
      }
    }
  }

  private syncWithPriceRange() {
    if (this.isMin) {
      this.controller.inputs.controller.minRange?.setValue(
        this.mask.unmaskedValue,
      );
    } else {
      this.controller.inputs.controller.maxRange?.setValue(
        this.mask.unmaskedValue,
      );
    }
  }

  onChange = () => {
    // Обновляем значение в Tilda range элементе
    this.syncTElFromNode();
    this.stateChangeClear();
    // Синхронизируем все контроллеры
    this.controller.syncAll();
  };

  syncNodeFromTEl() {
    // Обновляем значение из Tilda range элемента
    const tildaRange = this.isMin
      ? this.controller.inputs.tElement.minRange
      : this.controller.inputs.tElement.maxRange;

    if (tildaRange) {
      this.mask.unmaskedValue = tildaRange.value;
    }
  }

  syncTElFromNode() {
    // Обновляем значение в Tilda range элементе
    const tildaRange = this.isMin
      ? this.controller.inputs.tElement.minRange
      : this.controller.inputs.tElement.maxRange;

    if (tildaRange) {
      // Проверяем, чтобы значения не пересекались
      this.validateAndSetTildaRangeValue(tildaRange);

      // Диспатчим событие на Tilda range элемент для инициации поиска новых карточек
      const event = new Event("input", { bubbles: true });
      tildaRange.dispatchEvent(event);
    }
  }

  private validateAndSetTildaRangeValue(tildaRange: HTMLInputElement) {
    if (!this.isMin) {
      // Если это максимальное значение, оно не должно быть меньше минимального
      const minRangeValue = parseInt(
        this.controller.inputs.tElement.minRange.value,
      );
      const currentVal = parseInt(this.mask.unmaskedValue);

      if (currentVal <= minRangeValue) {
        // Устанавливаем значение на 1 больше минимального
        const correctedValue = (minRangeValue + 1).toString();
        this.mask.unmaskedValue = correctedValue;
        tildaRange.value = correctedValue;
      } else {
        tildaRange.value = this.mask.unmaskedValue;
      }
    } else {
      // Если это минимальное значение, оно не должно превышать максимальное
      const maxRangeValue = parseInt(
        this.controller.inputs.tElement.maxRange.value,
      );
      const currentVal = parseInt(this.mask.unmaskedValue);

      if (currentVal >= maxRangeValue) {
        // Устанавливаем значение на 1 меньше максимального
        const correctedValue = (maxRangeValue - 1).toString();
        this.mask.unmaskedValue = correctedValue;
        tildaRange.value = correctedValue;
      } else {
        tildaRange.value = this.mask.unmaskedValue;
      }
    }
  }

  private getMinMaxLengthValues(): { minValue: number; maxValue: number } {
    const tildaMinInput = this.tElement.querySelector(
      ".t-store__filter__range_min",
    ) as HTMLInputElement;
    const tildaMaxInput = this.tElement.querySelector(
      ".t-store__filter__range_max",
    ) as HTMLInputElement;

    let minValue = 0;
    let maxValue = 1000000;

    if (this.isMin && tildaMinInput) {
      minValue = parseInt(
        tildaMinInput.getAttribute("data-min-val") || "0",
        10,
      );
      maxValue = parseInt(tildaMinInput.max, 10);
    } else if (!this.isMin && tildaMaxInput) {
      minValue = parseInt(tildaMaxInput.min, 10);
      maxValue = parseInt(
        tildaMaxInput.getAttribute("data-max-val") || "1000000",
        10,
      );
    }

    return { minValue, maxValue };
  }

  /**
   * Сбрасывает состояние сущности
   */
  reset = () => {
    // Устанавливаем значение на минимальное/максимальное в зависимости от типа поля
    if (this.isMin) {
      // Для поля "от" устанавливаем минимальное значение
      const { minValue } = this.getMinMaxLengthValues();
      this.mask.unmaskedValue = minValue.toString();
    } else {
      // Для поля "до" устанавливаем максимальное значение
      const { maxValue } = this.getMinMaxLengthValues();
      this.mask.unmaskedValue = maxValue.toString();
    }

    // Синхронизируем с оригинальным элементом
    this.syncTElFromNode();

    // Синхронизируем с узлом
    this.syncNodeFromTEl();

    // Обновляем состояние элемента очистки
    this.stateChangeClear();

    // Синхронизируем все компоненты
    this.controller.syncAll();

    // Обновляем z-index ползунков
    this.controller.updateRangeZIndex();

    console.log("reset price input");

    this.clearElement.remove();
  };

  setValue(value: string) {
    this.mask.unmaskedValue = value;
  }

  getValue(): string {
    return this.mask.unmaskedValue;
  }

  updateValue(value: string) {
    this.mask.unmaskedValue = value;
  }
}
