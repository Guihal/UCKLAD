/**
 * Точка входа для системы фильтров Tilda
 * Этот файл содержит основную логику инициализации и управления фильтрами
 */

// Импорты различных компонентов системы фильтров
import { AllControllers } from "../controllers/AllControllers"; // Тип для хранения всех контроллеров
import { Controller, ControllerNodesGetter } from "../controllers/controller"; // Базовый класс контроллера фильтра
import { SortController } from "../controllers/SortController"; // Контроллер для сортировки
import { avialableGetter } from "../elementsGetters/avialableGetter"; // Геттер для доступных элементов
import { navBarGetter } from "../elementsGetters/navBarGetter"; // Геттер для элементов навигационной панели
import { navBarLeftGetter } from "../elementsGetters/navBarLeftGetter"; // Геттер для элементов левой навигационной панели
import { popupGetter } from "../elementsGetters/popupGetter"; // Геттер для элементов всплывающего окна
import { PriceController } from "../controllers/PriceController"; // Контроллер для ценовых фильтров
import { createNavBar } from "./createNavBar"; // Функция создания навигационной панели
import { createPopup } from "./createPopup"; // Функция создания всплывающего окна
import { TemplateEntity } from "../entities/Template"; // Базовая сущность фильтра
import { setFiltersPadding } from "../filtersUtils/setFiltersPaddings"; // Утилита для установки отступов фильтров
import { waitFilters } from "../filtersUtils/waitFilters"; // Утилита ожидания загрузки фильтров
import { getNodes, NodesType } from "./getNodes"; // Функция получения узлов DOM
import { getElementByClassName } from "../utils/getElementByClassName"; // Утилита поиска элемента по классу
import { createPopupOpen } from "./createPopupOpen";

/**
 * Основная точка входа для системы фильтров
 * Находит все каталоги с классом "t951" и инициализирует для них фильтры
 */
export function filtersEntryPoint() {
  // Получаем коллекцию каталогов с классом "t951"
  const catalogs = document.getElementsByClassName(
    "t951",
  ) as HTMLCollectionOf<HTMLDivElement>;

  // Если каталогов нет, завершаем выполнение
  if (catalogs.length === 0) return;

  // Для каждого каталога вызываем точку входа
  for (let i = 0; i < catalogs.length; i++) {
    const catalog = catalogs[i];
    entryPoint(catalog);
  }
}

/**
 * Вспомогательная функция для применения утилит к каталогу
 * @param catalog - HTML элемент каталога
 */
function utils(catalog: HTMLDivElement) {
  // Устанавливаем отступы для фильтров
  setFiltersPadding(catalog);
}

/**
 * Асинхронная точка входа для конкретного каталога
 * Инициализирует систему фильтров для переданного каталога
 * @param catalog - HTML элемент каталога
 */
async function entryPoint(catalog: HTMLDivElement) {
  // Проверяем, инициализирован ли уже этот каталог
  if (catalog.classList.contains("init")) return;

  // Помечаем каталог как инициализированный
  catalog.classList.add("init");

  // Ждем загрузки фильтров и получаем боковую панель
  const sidebar = await waitFilters(catalog);

  // Создаем массив для хранения всех сущностей фильтров
  const allEntities: TemplateEntity[] = [];

  // Создаем объект для хранения всех контроллеров
  const allControllers: Record<string, Controller[]> = {};

  // Получаем узлы DOM для каталога и обновляем массив сущностей
  const getNodesResult = getNodes(catalog, allEntities);
  if (!getNodesResult) return;

  // Деструктурируем результат получения узлов
  const { nodes, id, popup } = getNodesResult;

  // Выводим в консоль popup для отладки
  console.log(popup);

  // Применяем вспомогательные утилиты к каталогу
  utils(catalog);

  // Создаем контроллеры для фильтров
  createControllers(catalog, sidebar, allEntities, allControllers, nodes);

  // Добавляем обработчик на кнопку очистки в popup
  addPopupClearHandler(nodes, allEntities);

  createPopupOpen(id, nodes);
}

/**
 * Добавляет обработчик на кнопку очистки в popup
 * @param nodes - узлы DOM для различных компонентов интерфейса
 * @param allEntities - массив всех сущностей фильтров
 */
function addPopupClearHandler(nodes: NodesType, allEntities: TemplateEntity[]) {
  const clearBtn =
    nodes.popup.footer?.querySelector<HTMLButtonElement>(".popup__clear");
  if (!clearBtn) return;

  clearBtn.addEventListener("click", () => {
    // Вызываем reset на всех сущностях, у которых есть этот метод
    allEntities.forEach((entity) => {
      if (typeof entity.reset === "function") {
        entity.reset();
      }
    });
  });
}

/**
 * Создает контроллеры для различных типов фильтров
 * @param catalog - HTML элемент каталога
 * @param sidebar - HTML элемент боковой панели
 * @param allEntities - массив всех сущностей фильтров
 * @param allControllers - объект для хранения всех контроллеров
 * @param nodes - узлы DOM для различных компонентов интерфейса
 */
export function createControllers(
  catalog: HTMLDivElement,
  sidebar: HTMLElement,
  allEntities: TemplateEntity[],
  allControllers: AllControllers,
  nodes: NodesType,
) {
  // Находим обертку фильтров по классу
  const sidebarWrapper = getElementByClassName(
    "t-store__filter__options",
    sidebar,
  );
  if (!sidebarWrapper) return;

  // Преобразуем коллекцию узлов в массив
  const sidebarFilters = Array.from(
    sidebarWrapper.childNodes,
  ) as HTMLDivElement[];

  // Для каждого фильтра создаем соответствующий контроллер

  const createFilters = (getter: ControllerNodesGetter, isSkip = false) => {
    return (filter: HTMLElement, i: number) => {
      if (isSkip && i > 4) return;

      if (filter.classList.contains("t-store__filter__item_price")) {
        new PriceController(filter, allControllers, allEntities, getter, nodes);
      }

      // Если это фильтр доступности
      if (filter.classList.contains("t-store__filter__item_available")) {
        const gettera = isSkip
          ? avialableGetter(nodes.navBar.navBarRightWrapper)
          : avialableGetter(nodes.popup.footer);
        new Controller(filter, allControllers, allEntities, gettera, nodes);
        return;
      }

      // Если это чекбоксный фильтр
      if (filter.classList.contains("t-store__filter__item_checkbox")) {
        new Controller(filter, allControllers, allEntities, getter, nodes);
        return;
      }

      // Если это радиокнопочный фильтр
      if (filter.classList.contains("t-store__filter__item_checkbox")) {
        new Controller(filter, allControllers, allEntities, getter, nodes);
        return;
      }
    };
  };

  const createNavFilters = createFilters(navBarGetter, true);
  const createPopupFilters = createFilters(popupGetter, false);

  sidebarFilters.forEach((filter: HTMLElement, i: number) => {
    createNavFilters(filter, i);
    createPopupFilters(filter, i);
  });

  // Находим и создаем контроллер для сортировки
  const sortSelect = getElementByClassName("t-store__sort-select", catalog);

  if (sortSelect) {
    new SortController(
      sortSelect as HTMLElement,
      allControllers,
      allEntities,
      navBarLeftGetter,
      nodes,
    );
  }
}
