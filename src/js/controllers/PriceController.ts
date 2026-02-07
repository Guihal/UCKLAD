/**
 * Контроллер для ценовых фильтров
 * Расширяет базовый контроллер и добавляет специфичную логику для работы с ценами
 */

// Импорты сущностей для ценовых фильтров
import { PriceInputEntity } from "../entities/PriceInput"; // Сущность для полей ввода цен
import { PriceRangeEntity } from "../entities/PriceRange"; // Сущность для ползунков диапазона цен
import { TemplateEntity } from "../entities/Template"; // Базовая сущность фильтра
import { createElement } from "../utils/createElement"; // Утилита создания элементов
import { getElementByClassName } from "../utils/getElementByClassName"; // Утилита поиска элемента по классу
import { Controller } from "./controller"; // Базовый класс контроллера

/**
 * Класс контроллера для ценовых фильтров
 * Расширяет базовый контроллер и добавляет специфичную логику для работы с ценами
 */
export class PriceController extends Controller {
  // Объект для хранения элементов управления ценой
  inputs: {
    // Элементы, созданные контроллером
    controller: {
      maxRange: PriceRangeEntity; // Максимальное значение диапазона
      minRange: PriceRangeEntity; // Минимальное значение диапазона
      maxField: PriceInputEntity; // Поле ввода максимальной цены
      minField: PriceInputEntity; // Поле ввода минимальной цены
    };
    // Оригинальные элементы из Tilda
    tElement: {
      maxField: HTMLInputElement; // Оригинальное поле ввода максимальной цены
      minField: HTMLInputElement; // Оригинальное поле ввода минимальной цены
      maxRange: HTMLInputElement; // Оригинальный ползунок максимальной цены
      minRange: HTMLInputElement; // Оригинальный ползунок минимальной цены
    };
  };

  // Обертка для верхнего элемента (диапазон)
  topWrapper: HTMLElement;

  // Обертка для нижнего элемента (поля ввода)
  bottomWrapper: HTMLElement;

  /**
   * Создает обертки для элементов управления ценой
   */
  createWrappers() {
    // Создаем обертку для диапазона
    this.topWrapper = createElement("div", {
      className: "filters__price-wrapper filters__price__range-wrapper",
    });

    // Создаем визуальный трек
    const visualTrack = createElement("div", {
      className: "filters__price__visual-track",
    });

    // Создаем прогресс-бар
    const progressBar = createElement("div", {
      className: "filters__price__progress",
    });

    visualTrack.appendChild(progressBar);
    this.topWrapper.appendChild(visualTrack);

    // Создаем обертку для полей ввода
    this.bottomWrapper = createElement("div", {
      className: "filters__price-wrapper filters__price__input-wrapper",
    });

    // Добавляем обертки к контенту
    this.content.append(this.topWrapper, this.bottomWrapper);
  }

  /**
   * Инициализирует контроллер цен
   */
  init() {
    // Находим заголовок фильтра
    const title = getElementByClassName(
      "t-store__filter__item-title",
      this.tElement,
    );
    if (!title) return;

    // Устанавливаем ключ как текст заголовка
    this.key = title.textContent.trim();

    // Создаем узел контроллера
    this.createNode();

    // Создаем обертки для элементов
    this.createWrappers();

    // Находим оригинальные элементы ввода
    this.findOriginalInputs();

    // Создаем элементы управления для контроллера
    this.createControllerInputs();

    // Создаем элемент очистки
    this.createClear();

    // Добавляем контроллер в общую коллекцию
    this.pushToAllControllers();

    // Синхронизируем состояние со всеми контроллерами
    this.syncAll();

    // Добавляем синхронизацию между компонентами
    this.syncComponents();

    // Устанавливаем z-index для range ползунков
    this.updateRangeZIndex();
  }

  /**
   * Обновляет z-index для range ползунков
   * Ползунок, находящийся на граничном значении, имеет более высокий z-index
   */
  updateRangeZIndex() {
    if (!this.inputs?.controller?.minRange || !this.inputs?.controller?.maxRange) return;

    const minValue = parseInt(this.inputs.controller.minRange.getValue());
    const maxValue = parseInt(this.inputs.controller.maxRange.getValue());

    // Если min достиг max (с учетом валидации), поднимаем minRange
    if (minValue >= maxValue - 1) {
      this.inputs.controller.minRange.node.style.zIndex = "10";
      this.inputs.controller.maxRange.node.style.zIndex = "1";
    }
    // Если max достиг min, поднимаем maxRange
    else if (maxValue <= minValue + 1) {
      this.inputs.controller.maxRange.node.style.zIndex = "10";
      this.inputs.controller.minRange.node.style.zIndex = "1";
    }
    // В противном случае возвращаем дефолтные значения
    else {
      this.inputs.controller.minRange.node.style.zIndex = "2";
      this.inputs.controller.maxRange.node.style.zIndex = "1";
    }
  }

  /**
   * Находит оригинальные элементы ввода из Tilda
   */
  findOriginalInputs() {
    // Находим оригинальные input'ы из tElement
    const minInput = this.tElement.querySelector(
      ".js-store-filter-pricemin",
    ) as HTMLInputElement;
    const maxInput = this.tElement.querySelector(
      ".js-store-filter-pricemax",
    ) as HTMLInputElement;

    // Находим оригинальные range'ы из tElement
    const minRange = this.tElement.querySelector(
      ".t-store__filter__range_min",
    ) as HTMLInputElement;
    const maxRange = this.tElement.querySelector(
      ".t-store__filter__range_max",
    ) as HTMLInputElement;

    // Проверяем, все ли элементы найдены
    if (!minInput || !maxInput || !minRange || !maxRange) {
      console.error(
        "Не найдены оригинальные input или range элементы для цены",
      );
      return;
    }

    // Сохраняем найденные элементы
    this.inputs = {
      controller: {
        maxRange: null,
        minRange: null,
        maxField: null,
        minField: null,
      },
      tElement: {
        maxField: maxInput,
        minField: minInput,
        maxRange: maxRange,
        minRange: minRange,
      },
    };
  }

  /**
   * Создает сущности для элементов управления ценой
   */
  createControllerInputs() {
    if (!this.inputs) return;

    // Создаем сущности для контроллера
    this.inputs.controller.minRange = new PriceRangeEntity(
      this.tElement,
      this,
      this.allEntities,
      true, // isMin - указывает, что это минимальное значение
    );

    this.inputs.controller.maxRange = new PriceRangeEntity(
      this.tElement,
      this,
      this.allEntities,
      false, // isMax - указывает, что это максимальное значение
    );

    this.inputs.controller.minField = new PriceInputEntity(
      this.tElement,
      this,
      this.allEntities,
      true, // isMin - указывает, что это минимальное значение
    );

    this.inputs.controller.maxField = new PriceInputEntity(
      this.tElement,
      this,
      this.allEntities,
      false, // isMax - указывает, что это максимальное значение
    );
  }

  /**
   * Синхронизирует все элементы управления ценой
   */
  syncAll() {
    // Синхронизируем минимальный диапазон
    if (this.inputs?.controller?.minRange) {
      this.inputs.controller.minRange.syncNodeFromTEl();
    }

    // Синхронизируем максимальный диапазон
    if (this.inputs?.controller?.maxRange) {
      this.inputs.controller.maxRange.syncNodeFromTEl();
    }

    // Синхронизируем минимальное поле ввода
    if (this.inputs?.controller?.minField) {
      this.inputs.controller.minField.syncNodeFromTEl();
    }

    // Синхронизируем максимальное поле ввода
    if (this.inputs?.controller?.maxField) {
      this.inputs.controller.maxField.syncNodeFromTEl();
    }
  }

  /**
   * Метод для синхронизации между всеми компонентами
   */
  syncComponents() {
    // Синхронизируем минимальный диапазон с полем ввода минимальной цены
    if (
      this.inputs?.controller?.minRange &&
      this.inputs?.controller?.minField
    ) {
      // Когда изменяется поле ввода, обновляем диапазон
      this.inputs.controller.minField.input.addEventListener("input", () => {
        const value = this.inputs.controller.minField.getValue();
        this.inputs.controller.minRange.setValue(value);
      });

      // Когда изменяется диапазон, обновляем поле ввода
      this.inputs.controller.minRange.input.addEventListener("input", () => {
        const value = this.inputs.controller.minRange.getValue();
        this.inputs.controller.minField.updateValue(value);
      });
    }

    // Синхронизируем максимальный диапазон с полем ввода максимальной цены
    if (
      this.inputs?.controller?.maxRange &&
      this.inputs?.controller?.maxField
    ) {
      // Когда изменяется поле ввода, обновляем диапазон
      this.inputs.controller.maxField.input.addEventListener("input", () => {
        const value = this.inputs.controller.maxField.getValue();
        this.inputs.controller.maxRange.setValue(value);
      });

      // Когда изменяется диапазон, обновляем поле ввода
      this.inputs.controller.maxRange.input.addEventListener("input", () => {
        const value = this.inputs.controller.maxRange.getValue();
        this.inputs.controller.maxField.updateValue(value);
      });
    }
  }

  /**
   * Синхронизирует оригинальные элементы Tilda с элементами контроллера
   */
  syncTElFromNode() {
    // Синхронизируем с оригинальными элементами Tilda
    if (this.inputs?.tElement?.minRange && this.inputs?.controller?.minRange) {
      // Проверяем, чтобы максимальное значение не было меньше минимального
      const minVal = parseInt(this.inputs.controller.minRange.getValue());
      const maxVal = parseInt(this.inputs.controller.maxRange.getValue());

      if (minVal > maxVal) {
        // Меняем местами значения
        this.inputs.tElement.minRange.value = maxVal.toString();
        this.inputs.tElement.maxRange.value = minVal.toString();

        // Обновляем соответствующие элементы контроллера
        this.inputs.controller.minRange.setValue(maxVal.toString());
        this.inputs.controller.maxRange.setValue(minVal.toString());
      } else {
        // Обычная синхронизация
        this.inputs.tElement.minRange.value =
          this.inputs.controller.minRange.getValue();
        this.inputs.tElement.maxRange.value =
          this.inputs.controller.maxRange.getValue();
      }
    }
  }
}
