import { debounce } from "../utils/debounce";
import { reactive } from "../utils/reactive";
import { createCard } from "./createCard";
import { getProducts } from "./getProducts";
import { SearchMarkup } from "./render";

export class Search {
  nodes: SearchMarkup;
  input: HTMLInputElement;
  clear: HTMLButtonElement;
  productsContainer: HTMLElement;
  abortController: AbortController;

  state: {
    value: "loading" | "default";
  } = reactive(
    {
      value: "loading",
    },
    (_, newV, oldV) => {
      this.productsContainer.classList.remove(oldV);
      this.productsContainer.classList.add(newV);
    },
  );
  isEmpty: {
    value: boolean;
  } = reactive(
    {
      value: true,
    },
    () => {
      if (this.isEmpty.value) {
        this.input.classList.add("empty");
        this.nodes.startPage.classList.add("show");
        this.nodes.productsPage.classList.remove("show");
      } else {
        this.input.classList.remove("empty");
        this.nodes.startPage.classList.remove("show");
        this.nodes.productsPage.classList.add("show");
      }
    },
  );

  constructor(nodes: SearchMarkup) {
    this.nodes = nodes;
    this.input = this.nodes.input;
    this.clear = this.nodes.clear;
    this.productsContainer = nodes.products;

    this.isEmpty.value = "" === this.input.value;

    this.addEvents();
  }

  addEvents() {
    this.input.addEventListener("input", debounce(this.onInput, 100));
    this.clear.addEventListener("click", this.clearInput);
  }

  onInput = () => {
    this.isEmpty.value = "" === this.input.value;
    this.fillCards();
  };

  fillCards = async () => {
    if (this.abortController) {
      this.abortController.abort();
    }
    if (this.input.value === "") return;

    this.state.value = "loading";

    this.abortController = new AbortController();
    const resp = await getProducts({
      query: this.input.value,
      abortController: this.abortController,
    });

    if (!resp) {
      return;
    }

    this.state.value = "default";

    this.productsContainer.innerHTML = "";

    if (resp.products.length === 0) {
      this.setEmpty();
      return;
    }

    resp.products.forEach((product) => {
      this.productsContainer.append(createCard(product));
    });
  };

  setEmpty() {
    console.log("empty");
    this.productsContainer.innerHTML = `
      <div class="search__empty-text">Ничего не найдено. Попробуйте изменить запрос и мы поищем ещё раз.</div>`;
  }

  clearInput = () => {
    this.input.value = "";

    const event = new Event("input");

    this.input.dispatchEvent(event);
  };
}
