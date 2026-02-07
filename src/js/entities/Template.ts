/**
 * Базовая сущность фильтра
 * Представляет собой отдельный элемент фильтра (например, чекбокс, цвет и т.д.)
 */

// Импорты
import { Controller } from "../controllers/controller"; // Класс контроллера
import { createElement } from "../utils/createElement"; // Утилита создания элементов
import { reactive } from "../utils/reactive"; // Утилита реактивности

/**
 * Базовая сущность фильтра
 * Представляет собой отдельный элемент фильтра (например, чекбокс, цвет и т.д.)
 */
export class TemplateEntity {
  // Оригинальный элемент фильтра из Tilda
  tElement: HTMLElement;

  // Созданный узел сущности
  node: HTMLElement;

  // Контроллер, которому принадлежит эта сущность
  controller: Controller;

  // Input элемент, связанный с этой сущностью
  input: HTMLInputElement;

  // Элемент для очистки фильтра
  clearElement: HTMLDivElement;

  // Текстовое содержимое сущности
  text: string;

  // Реактивное свойство для отслеживания состояния checked
  isChecked: { value: boolean } = reactive(
    {
      value: false,
    },
    (_, newV, old) => {
      // При изменении состояния обновляем input и элемент очистки
      this.input.checked = newV;
      this.stateChangeClear();
    },
  );

  // Флаг для пропуска стандартного обработчика событий
  skipEventHandler = false;

  /**
   * Конструктор сущности
   * @param tElement - оригинальный элемент фильтра из Tilda
   * @param controller - контроллер, которому принадлежит эта сущность
   * @param allEntities - массив всех сущностей
   */
constructor(
    tElement: HTMLElement,
    controller: Controller,
    allEntities: TemplateEntity[],
  ) {
    // Сохраняем оригинальный элемент
    this.tElement = tElement;

    // Добавляем эту сущность к общему списку
    allEntities.push(this);

    // Сохраняем контроллер
    this.controller = controller;

    // Получаем текстовое содержимое
    this.text = this.tElement.textContent.trim();

    // Создаем узел сущности
    this.createNode();

    // Инициализируем элемент очистки
    this.initClear();

    // Добавляем обработчики событий
    this.addEvent();
  }

  /**
   * Инициализирует элемент для очистки фильтра
   */
  initClear = () => {
    // Создаем элемент кнопки очистки
    this.clearElement = createElement("div", {
      className: "filters__clear_btn",
      innerHTML: `<span>${this.text}</span><svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6L12 12" stroke="#141315" stroke-width="1.3"/><path d="M12 6L6 12" stroke="#141315" stroke-width="1.3"/></svg>`,
    });

    // Устанавливаем текст в качестве data-атрибута
    this.clearElement.dataset.text = this.text;

    // Добавляем обработчик клика для сброса состояния
    this.clearElement.addEventListener("click", this.reset);
  };

  /**
   * Обновляет состояние элемента очистки в зависимости от isChecked
   */
  stateChangeClear = () => {
    // Создаем уникальный селектор по тексту и ID контроллера для предотвращения дублирования
    const selector = `[data-text="${this.text}"]`;
    const existingElements = this.controller.clear.content.querySelectorAll(selector);
    
    // Проверяем, есть ли уже такой же элемент (с таким же текстом)
    const hasExistingElement = Array.from(existingElements).some((el: HTMLElement) => 
      el.dataset.text === this.text
    );

    if (!this.isChecked.value) {
      // Если не отмечен, удаляем элемент очистки
      if (existingElements.length === 0) return;
      
      // Удаляем все элементы с таким текстом (на случай дублирования)
      existingElements.forEach((el: HTMLElement) => {
        if (el.dataset.text === this.text) {
          el.remove();
        }
      });
    } else {
      // Если отмечен, добавляем элемент очистки только если его еще нет
      if (hasExistingElement) return;
      this.controller.clear.content.append(this.clearElement);
    }
  };

  /**
   * Создает узел сущности (реализуется в наследниках)
   */
  createNode() {}

  /**
   * Добавляет обработчики событий к элементу
   */
  addEvent() {
    if (this.skipEventHandler) return;
    
    // Добавляем обработчик изменения состояния input
    this.input.addEventListener(
      "change",
      () => {
        // Вызываем обработчик изменения состояния
        this.onChange();

        // Синхронизируем с оригинальным элементом
        this.syncTElFromNode();

        // Синхронизируем все контроллеры
        this.controller.syncAll();
      },
      {
        passive: true, // Устанавливаем passive для лучшей производительности
      },
    );
  }

  /**
   * Обработчик изменения состояния
   */
  onChange = () => {
    // Обновляем реактивное состояние
    this.isChecked.value = this.input.checked;
  };

  /**
   * Сбрасывает состояние сущности
   */
  reset = () => {
    // Устанавливаем значение в false
    this.isChecked.value = false;

    // Синхронизируем с оригинальным элементом
    this.syncTElFromNode();

    // Синхронизируем с узлом
    this.syncNodeFromTEl();

    // Выводим сообщение в консоль для отладки
    console.log("reset");
  };

  /**
   * Синхронизирует узел с оригинальным элементом (реализуется в наследниках)
   */
  syncNodeFromTEl() {}

  /**
   * Синхронизирует оригинальный элемент с узлом (реализуется в наследниках)
   */
  syncTElFromNode() {}
}
