/**
 * Функция получения узлов DOM для различных компонентов интерфейса
 * Создает и возвращает узлы для всплывающего окна, навигационной панели и очистки фильтров
 */

// Импорты
import { createClear } from "./createClear"; // Функция создания элемента очистки
import { createNavBar } from "./createNavBar"; // Функция создания навигационной панели
import { createPopup } from "./createPopup"; // Функция создания всплывающего окна
import { TemplateEntity } from "../entities/Template"; // Базовая сущность фильтра
import { getElementByClassName } from "../utils/getElementByClassName"; // Утилита поиска элемента по классу

/**
 * Функция получения узлов DOM для различных компонентов интерфейса
 * @param catalog - HTML элемент каталога
 * @param allEntities - массив всех сущностей
 * @returns объект с узлами для различных компонентов или null в случае ошибки
 */
export function getNodes(
  catalog: HTMLDivElement,
  allEntities: TemplateEntity[],
) {
  // Создаем всплывающее окно
  const createPopupResult = createPopup(catalog);
  if (!createPopupResult) return null;
  const { id, popup, nodes: popupNodes } = createPopupResult;

  // Создаем навигационную панель
  const createNavBarResult = createNavBar(catalog);
  if (!createNavBarResult) return null;

  // Находим контейнер сетки товаров
  const gridCont = getElementByClassName("t-store__grid-cont", catalog);
  if (!gridCont) return null;

  // Добавляем навигационную панель в начало контейнера сетки
  gridCont.prepend(createNavBarResult.navBar);

  // Возвращаем объект с узлами для различных компонентов
  return {
    id, // ID всплывающего окна
    popup, // Объект всплывающего окна
    nodes: {
      popup: popupNodes, // Узлы всплывающего окна
      navBar: createNavBarResult, // Узлы навигационной панели
      clear: createClear(catalog, allEntities, createNavBarResult.navBar), // Узлы элемента очистки
    },
  };
}

// Тип для узлов, возвращаемых функцией getNodes
export type NodesType = NonNullable<ReturnType<typeof getNodes>>["nodes"];
