/**
 * Класс контроллера фильтра
 * Управляет поведением и состоянием отдельного фильтра
 */

// Импорты сущностей фильтров
import { Avialable } from "../entities/Avialable"; // Сущность для фильтра "В наличии"
import { Checkbox } from "../entities/Checkbox"; // Сущность для чекбоксов
import { Color } from "../entities/Color"; // Сущность для цветов
import { TemplateEntity } from "../entities/Template"; // Базовая сущность фильтра
import { NodesType } from "../catalog/getNodes"; // Тип для узлов DOM
import { createElement } from "../utils/createElement"; // Утилита создания элементов
import { getElementByClassName } from "../utils/getElementByClassName"; // Утилита поиска элемента по классу
import { AllControllers } from "./AllControllers"; // Тип для хранения всех контроллеров

/**
 * Тип для функции получения элементов контроллера
 * Возвращает узел и контент контроллера
 */
export type ControllerNodesGetter = (controller: Controller) => {
  node: HTMLElement;
  content: HTMLElement;
};

/**
 * Класс контроллера фильтра
 * Управляет поведением и состоянием отдельного фильтра
 */
export class Controller {
  // Оригинальный элемент фильтра из Tilda
  tElement: HTMLElement;

  // Созданный узел контроллера
  node: HTMLElement;

  // Контент контроллера
  content: HTMLElement;

  // Массив сущностей, связанных с этим контроллером
  entities: TemplateEntity[] = [];

  // Объект для хранения всех контроллеров
  allControllers: AllControllers;

  // Массив всех сущностей
  allEntities: TemplateEntity[];

  // Место для размещения контроллера
  place: HTMLElement;

  // Узлы DOM для различных компонентов интерфейса
  nodes: NodesType;

  // Функция для получения элементов контроллера
  controllerElementsGetter: ControllerNodesGetter;

  // Объект для очистки фильтра
  clear: {
    content: HTMLElement;
    node: HTMLElement;
  };

  // Ключ для идентификации контроллера
  key: string;

  /**
   * Конструктор контроллера
   * @param tElement - оригинальный элемент фильтра из Tilda
   * @param allControllers - объект для хранения всех контроллеров
   * @param allEntities - массив всех сущностей
   * @param controllerElementsGetter - функция для получения элементов контроллера
   * @param nodes - узлы DOM для различных компонентов интерфейса
   */
  constructor(
    tElement: HTMLElement,
    allControllers: AllControllers,
    allEntities: TemplateEntity[],
    controllerElementsGetter: ControllerNodesGetter,
    nodes: NodesType,
  ) {
    // Сохраняем переданные параметры
    this.tElement = tElement;
    this.allControllers = allControllers;
    this.controllerElementsGetter = controllerElementsGetter;
    this.nodes = nodes;
    this.allEntities = allEntities;

    // Инициализируем контроллер
    this.init();
  }

  /**
   * Добавляет текущий контроллер в общую коллекцию контроллеров
   */
  pushToAllControllers() {
    if (this.allControllers[this.key]) {
      // Если уже есть контроллеры с таким ключом, добавляем к ним
      this.allControllers[this.key].push(this);
      return;
    }

    // Иначе создаем новый массив с этим контроллером
    this.allControllers[this.key] = [this];
  }

  /**
   * Создает элемент для очистки фильтра
   */
  createClear() {
    // Проверяем, нет ли уже clear-элемента для этого ключа
    const existingClearNode = this.nodes.clear.clearInner.querySelector(
      `.filters__clear__controller[data-key="${this.key}"]`,
    );

    if (existingClearNode) {
      // Если элемент уже существует, используем его для предотвращения дублирования
      const existingContent = existingClearNode.querySelector(
        ".filters__clear__controller-content",
      );

      this.clear = {
        content: existingContent as HTMLElement,
        node: existingClearNode as HTMLElement,
      };

      return;
    }

    // Создаем узел для кнопки очистки
    const node = createElement("div", {
      className: "filters__clear__controller",
    });

    // Добавляем data-атрибут для идентификации
    node.dataset.key = this.key;

    // Создаем текст с названием фильтра
    const text = createElement("div", {
      className: "filters__clear__controller_text",
      textContent: `${this.key}:`,
    });

    // Создаем контент для кнопок очистки
    const content = createElement("div", {
      className: "filters__clear__controller-content",
    });

    // Сохраняем элементы очистки
    this.clear = { content, node };

    // Добавляем текст и контент к узлу
    this.clear.node.append(text, this.clear.content);

    // Добавляем узел к внутреннему элементу очистки
    this.nodes.clear.clearInner.append(this.clear.node);
  }

  /**
   * Инициализирует контроллер
   */
  init() {
    // Находим заголовок фильтра
    const title = getElementByClassName(
      "t-store__filter__item-title",
      this.tElement,
    );
    
    // Устанавливаем ключ как текст заголовка, если он найден
    if (title) {
      this.key = title.textContent.trim();
    }

    // Создаем узел контроллера
    this.createNode();

    // Заполняем контент
    this.fillContent();

    // Создаем элемент очистки
    this.createClear();

    // Добавляем контроллер в общую коллекцию
    this.pushToAllControllers();

    // Синхронизируем состояние со всеми контроллерами
    this.syncAll();
  }

  /**
   * Создает узел контроллера с помощью переданной функции
   */
  createNode() {
    // Вызываем функцию получения элементов контроллера
    const { node, content } = this.controllerElementsGetter(this);

    // Сохраняем узел и контент
    this.node = node;
    this.content = content;
  }

  /**
   * Определяет тип сущности на основе элемента
   * @param el - HTML элемент
   * @returns конструктор сущности
   */
  getEntity = (el: HTMLElement) => {
    if (this.tElement.classList.contains("t-store__filter__item_available")) {
      // Если это фильтр доступности, устанавливаем ключ "В наличии"
      this.key = "В наличии";
      return Avialable;
    }

    // Если это цветовой чекбокс
    if (el.classList.contains("t-store__filter__checkbox_color")) return Color;

    // Если это обычный чекбокс
    if (el.classList.contains("t-store__filter__checkbox")) return Checkbox;
  };

  /**
   * Создает сущность на основе элемента
   * @param el - HTML элемент
   */
  createEntity = (el: HTMLElement) => {
    // Получаем конструктор сущности
    const EntityConstructor = this.getEntity(el) as
      | typeof TemplateEntity
      | null;
    if (!EntityConstructor) return;

    // Создаем экземпляр сущности
    const entity = new EntityConstructor(el, this, this.allEntities);

    // Добавляем сущность к списку сущностей этого контроллера
    this.entities.push(entity);

    // Добавляем сущность к общему списку сущностей
    this.allEntities.push(entity);
  };

  /**
   * Заполняет контент контроллера сущностями
   */
  fillContent() {
    // Если это фильтр сортировки, создаем одну сущность RadioSort
    if (this.tElement.classList.contains("t-store__filter__item_sort-mobile")) {
      this.createEntity(this.tElement);
      return;
    }

    // Получаем все label элементы внутри tElement
    const els = Array.from(
      this.tElement.getElementsByTagName("label"),
    ) as HTMLElement[];

    // Для каждого элемента создаем сущность
    els.forEach(this.createEntity);
  }

  /**
   * Синхронизирует состояние со всеми контроллерами с тем же ключом
   */
  syncAll() {
    this.allControllers[this.key].forEach(this.sync);
  }

  /**
   * Синхронизирует состояние сущностей с DOM элементами
   * @param controller - контроллер для синхронизации (по умолчанию текущий)
   */
  sync = (controller: Controller = this) => {
    controller.entities.forEach((entity) => entity.syncNodeFromTEl());
  };
}
