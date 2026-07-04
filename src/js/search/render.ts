import { createElement } from "../utils/createElement";

/**
 * Создает разметку поиска
 * @returns Объект с контейнером и ключевыми элементами поиска
 */
export function createSearchMarkup() {
  const container = createElement<"div">("div", {
    className: "popup search",
    id: "search",
    innerHTML: `
    <div class="popup__inner">
        <div class="popup__wrapper">
            <div class="search__input-zone">
                <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z"
                        stroke="#141315"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                    <path
                        d="M21.35 21.35L17 17"
                        stroke="#141315"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>
                <input type="text" name="search" class="search__input empty" placeholder="Поиск"/>
                <button class="search__clear">
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M17.7981 6.20215L6.20215 17.7981"
                            stroke="#141315"
                            stroke-width="1.3"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                        <path
                            d="M6.20215 6.20215L17.7981 17.7981"
                            stroke="#141315"
                            stroke-width="1.3"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                    </svg>
                </button>
            </div>
            <div class="search__content">
                <div class="search__start-page show">
                    <div
                        class="search__start-page-wrapper search__popular-categories"
                    >
                        <div class="search_title">Популярные запросы</div>
                        <div class="search__popular">
                        </div>
                    </div>
                    <div class="search__start-page-wrapper js-store-grid-cont">
                        <div class="search_title">Популярные товары</div>
                        <div
                            class="search__popular-products search__products t-store__card-list"
                        ></div>
                    </div>
                </div>
                <div class="search__products-page js-store-grid-cont">
                    <div class="search_title">Популярные запросы</div>
                    <div class="search__products t-store__card-list"></div>
                </div>
            </div>
        </div>
    </div>
    `,
  });

  return {
    popup: container,
    popularCategories: container.querySelector(
      ".search__popular-categories .search__popular",
    )! as HTMLElement,
    popularProducts: container.querySelector(
      ".search__popular-products",
    )! as HTMLElement,
    products: container.querySelector(
      ".search__products-page .search__products",
    )! as HTMLElement,
    clear: container.querySelector(".search__clear")! as HTMLButtonElement,
    input: container.querySelector(".search__input")! as HTMLInputElement,
    startPage: container.querySelector(".search__start-page") as HTMLDivElement,
    productsPage: container.querySelector(
      ".search__products-page",
    ) as HTMLDivElement,
  };
}

/**
 * Тип возвращаемого значения createSearchMarkup
 */
export type SearchMarkup = ReturnType<typeof createSearchMarkup>;
