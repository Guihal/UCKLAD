import IMask from "imask";
import { createElement } from "../utils/createElement";
import { getElementByClassName } from "../utils/getElementByClassName";
import { Checkbox } from "./Checkbox";
import { TemplateEntity } from "./Template";
import { PriceController } from "../controllers/PriceController";
import { PriceInputEntity } from "./PriceInput";

export class PriceRangeEntity extends TemplateEntity {
  mask: typeof IMask.InputMask<any>;
  controller: PriceController;
  isMin: boolean;
  originalValue: string;
  isDragging: boolean = false;
  thumb: HTMLElement;
  track: HTMLElement;

  constructor(
    tElement: HTMLElement,
    controller: PriceController,
    allEntities: TemplateEntity[],
    isMin: boolean = true,
  ) {
    super(tElement, controller, allEntities);
    this.isMin = isMin;

    // Устанавливаем оригинальное значение для сравнения
    const defaultValue = this.getDefaultValue();
    this.originalValue = defaultValue;
  }

  /**
   * Получает оригинальное значение
   */
  getDefaultValue(): string {
    const tildaRangeInput = this.isMin
      ? this.controller.inputs.tElement.minRange
      : this.controller.inputs.tElement.maxRange;

    return tildaRangeInput ? tildaRangeInput.value : "0";
  }

  createNode() {
    // Получаем минимальное и максимальное значение из data-атрибутов tElement
    const { minValue, maxValue } = this.getMinMaxValues();

    // Создаем обертку для ползунка
    this.node = createElement("div", {
      className: `filters__price-range ${this.isMin ? "filters__price-range_min" : "filters__price-range_max"}`,
    });

    // Создаем скрытый input для сохранения значения
    this.input = createElement("input", {
      type: "range",
      className: "filters__price-range-hidden",
      min: minValue.toString(),
      max: maxValue.toString(),
      value: (this.isMin ? minValue : maxValue).toString(),
    }) as HTMLInputElement;

    (this.input as HTMLElement).style.display = "none";

    // Добавляем скрытый input к node
    this.node.appendChild(this.input);

    // Создаем визуальный ползунок (thumb) и сохраняем в памяти
    this.thumb = createElement("div", {
      className: "filters__price-range-thumb",
    });

    this.node.appendChild(this.thumb);

    // Добавляем range в соответствующий wrapper в контроллере
    this.appendToWrapper();

    // Устанавливаем начальное значение
    this.setInitialValue();

    // Получаем трек для вычислений (после добавления в DOM)
    this.getTrack();

    // Добавляем обработчики событий для drag'n'drop
    this.addDragHandlers();
  }

  private getTrack() {
    this.track = this.controller.topWrapper.querySelector(".filters__price__visual-track") as HTMLElement;
  }

  private addDragHandlers() {
    if (!this.thumb) return;

    const startHandler = (e: Event) => this.handleDragStart(e as MouseEvent | TouchEvent);

    this.thumb.addEventListener("mousedown", startHandler);
    this.thumb.addEventListener("touchstart", startHandler, { passive: false });

    const moveHandler = (e: Event) => this.handleDragMove(e as MouseEvent | TouchEvent);

    document.addEventListener("mousemove", moveHandler);
    document.addEventListener("touchmove", moveHandler, { passive: false });

    const endHandler = (e: Event) => this.handleDragEnd();

    document.addEventListener("mouseup", endHandler);
    document.addEventListener("touchend", endHandler);
  }

  private handleDragStart = (e: MouseEvent | TouchEvent) => {
    this.isDragging = true;
    e.preventDefault();
  };

  private handleDragMove = (e: MouseEvent | TouchEvent) => {
    if (!this.isDragging) return;

    // Получаем трек, если еще не инициализирован
    if (!this.track) {
      this.getTrack();
    }

    if (!this.track) return;

    // Предотвращаем скролл на touch устройствах
    if (e instanceof TouchEvent) {
      e.preventDefault();
    }

    const rect = this.track.getBoundingClientRect();
    let clientX: number;

    if (e instanceof MouseEvent) {
      clientX = e.clientX;
    } else {
      clientX = e.touches[0].clientX;
    }

    const { minValue, maxValue } = this.getMinMaxValues();
    const range = maxValue - minValue;
    const offsetX = clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, offsetX / rect.width));
    let newValue = Math.round(percentage * range + minValue);

    // Валидация значений
    if (this.isMin) {
      const maxRangeValue = parseInt(
        this.controller.inputs.tElement.maxRange.value,
      );
      if (newValue >= maxRangeValue) {
        newValue = maxRangeValue - 1;
      }
    } else {
      const minRangeValue = parseInt(
        this.controller.inputs.tElement.minRange.value,
      );
      if (newValue <= minRangeValue) {
        newValue = minRangeValue + 1;
      }
    }

    this.input.value = newValue.toString();
    this.updatePercentage();
    this.updateThumbPosition();
    this.syncWithPriceInput();
    this.syncTElFromNode();
  };

  private handleDragEnd = () => {
    if (!this.isDragging) return;

    this.isDragging = false;
    this.controller.syncAll();
    this.controller.updateRangeZIndex();
  };

  private updateThumbPosition() {
    const { minValue, maxValue } = this.getMinMaxValues();
    const currentValue = parseInt(this.input.value);
    const range = maxValue - minValue;
    const percentage = ((currentValue - minValue) / range) * 100;

    if (this.thumb) {
      this.thumb.style.left = `${percentage}%`;
    }
  }

  private getMinMaxValues(): { minValue: number; maxValue: number } {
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

  private appendToWrapper() {
    if (this.isMin) {
      this.controller.topWrapper.appendChild(this.node);
    } else {
      this.controller.topWrapper.appendChild(this.node);
    }
  }

  private setInitialValue() {
    const tildaMinInput = this.tElement.querySelector(
      ".t-store__filter__range_min",
    ) as HTMLInputElement;
    const tildaMaxInput = this.tElement.querySelector(
      ".t-store__filter__range_max",
    ) as HTMLInputElement;

    if (this.isMin && tildaMinInput) {
      this.input.value = tildaMinInput.value;
    } else if (!this.isMin && tildaMaxInput) {
      this.input.value = tildaMaxInput.value;
    }

    // Обновляем позицию thumb и проценты через requestAnimationFrame, чтобы DOM успел обновиться
    requestAnimationFrame(() => {
      this.updatePercentage();
      this.updateThumbPosition();
    });
  }

  addEvent() {
    this.input.addEventListener(
      "input",
      () => {
        // Проверяем, чтобы ползунки не проходили друг сквозь друга
        this.validateSliderPosition();

        this.onChange();

        // Синхронизируем с соответствующим PriceInput
        this.syncWithPriceInput();

        this.syncTElFromNode();
        this.controller.syncAll();

        // Обновляем проценты для CSS
        this.updatePercentage();

        // Обновляем z-index ползунков
        this.controller.updateRangeZIndex();

        // Обновляем состояние элемента очистки
        // this.stateChangeClear();
      },
      {
        passive: true,
      },
    );
  }

  private validateSliderPosition() {
    if (this.isMin) {
      // Если перемещается минимальный ползунок, он не должен превышать максимальный
      const maxRangeValue = parseInt(
        this.controller.inputs.tElement.maxRange.value,
      );
      const currentValue = parseInt(this.input.value);

      if (currentValue >= maxRangeValue) {
        this.input.value = (maxRangeValue - 1).toString(); // Оставляем разницу в 1
      }
    } else {
      // Если перемещается максимальный ползунок, он не должен быть меньше минимального
      const minRangeValue = parseInt(
        this.controller.inputs.tElement.minRange.value,
      );
      const currentValue = parseInt(this.input.value);

      if (currentValue <= minRangeValue) {
        this.input.value = (minRangeValue + 1).toString(); // Оставляем разницу в 1
      }
    }
  }

  private syncWithPriceInput() {
    if (this.isMin) {
      this.controller.inputs.controller.minField?.updateValue(this.input.value);
    } else {
      this.controller.inputs.controller.maxField?.updateValue(this.input.value);
    }
    const key = this.isMin ? "min" : "max";
    const priceInputEntity = this.controller.inputs.controller[
      key + "Field"
    ] as PriceInputEntity;

    priceInputEntity.input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  onChange = () => {
    // Обновляем значение в Tilda элементе
    this.syncTElFromNode();
    // Синхронизируем все контроллеры
    this.controller.syncAll();
  };

  syncNodeFromTEl() {
    // Обновляем значение из Tilda range элемента
    const tildaRangeInput = this.isMin
      ? this.controller.inputs.tElement.minRange
      : this.controller.inputs.tElement.maxRange;

    if (tildaRangeInput) {
      this.input.value = tildaRangeInput.value;
    }

    // Обновляем проценты для CSS
    this.updatePercentage();

    // Обновляем позицию ползунка
    this.updateThumbPosition();

    // Обновляем z-index ползунков
    this.controller.updateRangeZIndex();
  }

  syncTElFromNode() {
    // Обновляем значение в Tilda range элементе
    const tildaRangeInput = this.isMin
      ? this.controller.inputs.tElement.minRange
      : this.controller.inputs.tElement.maxRange;

    if (tildaRangeInput) {
      // Проверяем, чтобы ползунки не проходили друг сквозь друга
      this.validateAndSetTildaRangeValue(tildaRangeInput);

      // Диспатчим событие на Tilda range элемент для инициации поиска новых карточек
      const event = new Event("input", { bubbles: true });
      tildaRangeInput.dispatchEvent(event);
    }
  }

  private validateAndSetTildaRangeValue(tildaRangeInput: HTMLInputElement) {
    if (this.isMin) {
      // Если перемещается минимальный ползунок, он не должен превышать максимальный
      const maxRangeValue = parseInt(
        this.controller.inputs.tElement.maxRange.value,
      );
      const currentValue = parseInt(this.input.value);

      if (currentValue >= maxRangeValue) {
        this.input.value = (maxRangeValue - 1).toString(); // Оставляем разницу в 1
        tildaRangeInput.value = (maxRangeValue - 1).toString();
      } else {
        tildaRangeInput.value = this.input.value;
      }
    } else {
      // Если перемещается максимальный ползунок, он не должен быть меньше минимального
      const minRangeValue = parseInt(
        this.controller.inputs.tElement.minRange.value,
      );
      const currentValue = parseInt(this.input.value);

      if (currentValue <= minRangeValue) {
        this.input.value = (minRangeValue + 1).toString(); // Оставляем разницу в 1
        tildaRangeInput.value = (minRangeValue + 1).toString();
      } else {
        tildaRangeInput.value = this.input.value;
      }
    }
  }

  /**
   * Инициализирует элемент для очистки фильтра
   */
  initClear = () => {
    // Создаем элемент кнопки очистки
    // this.clearElement = createElement("div", {
    //   className: "filters__clear_btn",
    //   innerHTML: `<span>${this.controller.key} ${(this.isMin ? "от " : "до ") + this.getValueFormatted()} ₽</span><svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6L12 12" stroke="#141315" stroke-width="1.3"/><path d="M12 6L6 12" stroke="#141315" stroke-width="1.3"/></svg>`,
    // });
    // // Устанавливаем текст в качестве data-атрибута
    // this.clearElement.dataset.text = `${this.controller.key} ${(this.isMin ? "от " : "до ") + this.getValueFormatted()} ₽`;
    // // Добавляем обработчик клика для сброса состояния
    // this.clearElement.addEventListener("click", this.reset);
  };

  /**
   * Обновляет состояние элемента очистки в зависимости от значения цены
   */
  stateChangeClear = () => {
    // // Создаем селектор по тексту
    // const selector = `[data-text="${this.controller.key} ${(this.isMin ? "от " : "до ") + this.getValueFormatted()} ₽"]`;
    // // Находим элемент в контенте очистки контроллера
    // const el = this.controller.clear.content.querySelector(selector);
    // // Проверяем, отличается ли текущее значение от первоначального
    // const isChanged = this.getValue() !== this.originalValue;
    // if (!isChanged) {
    //   // Если значение не изменилось, удаляем элемент очистки
    //   if (!el) return;
    //   if (!el.isEqualNode(this.clearElement)) return;
    //   this.clearElement.remove();
    // } else {
    //   // Если значение изменилось, добавляем элемент очистки
    //   if (el) return;
    //   this.controller.clear.content.append(this.clearElement);
    // }
  };

  /**
   * Форматирует значение для отображения
   */
  getValueFormatted(): string {
    const numValue = parseInt(this.input.value) || 0;
    return `${numValue}`;
  }

  /**
   * Проверяет, изменилось ли значение по сравнению с оригинальным
   */
  isValueChanged(): boolean {
    return this.getValue() !== this.originalValue;
  }

  /**
   * Сбрасывает состояние сущности
   */
  reset = () => {
    // Устанавливаем значение на оригинальное
    this.input.value = this.originalValue;

    // Синхронизируем с оригинальным элементом
    this.syncTElFromNode();

    // Синхронизируем с узлом
    this.syncNodeFromTEl();

    // Обновляем состояние элемента очистки
    this.stateChangeClear();

    // Синхронизируем все компоненты
    this.controller.syncAll();

    // Обновляем проценты для CSS
    this.updatePercentage();

    // Обновляем z-index ползунков
    this.controller.updateRangeZIndex();

    console.log("reset price range");
  };

  setValue(value: string) {
    this.input.value = value;
    this.updatePercentage();
    this.updateThumbPosition();
    this.controller.updateRangeZIndex();
  }

  getValue(): string {
    return this.input.value;
  }

  updateValue(value: string) {
    this.input.value = value;
    this.updatePercentage();
    this.updateThumbPosition();
    this.controller.updateRangeZIndex();
  }

  private updatePercentage() {
    const { minValue, maxValue } = this.getMinMaxValues();
    const currentValue = parseInt(this.input.value);
    const range = maxValue - minValue;

    let percentage: number;

    if (this.isMin) {
      percentage = ((currentValue - minValue) / range) * 100;
      this.controller.topWrapper.style.setProperty("--price-min-percent", `${percentage}%`);
    } else {
      percentage = ((currentValue - minValue) / range) * 100;
      this.controller.topWrapper.style.setProperty("--price-max-percent", `${percentage}%`);
    }
  }
}
