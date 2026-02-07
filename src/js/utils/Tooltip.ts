import { reactive } from "./reactive";
export type TooltipState = "open" | "closed";

export class Tooltip {
  element: HTMLElement;
  button: HTMLElement;
  content: HTMLElement;
  state: {
    value: TooltipState;
  } = reactive(
    {
      value: "closed",
    },
    (_, newState, oldState) => {
      this.element.classList.remove(oldState);
      this.element.classList.add(newState);
    },
  );

  constructor(element: HTMLElement, button: HTMLElement, content: HTMLElement) {
    this.element = element;
    this.button = button;
    this.content = content;

    this.addEvents();
  }

  addEvents() {
    this.button.addEventListener("pointerdown", this.btnEvent);
  }

  isPointerDownInside = false;

  btnEvent = (e: PointerEvent) => {
    e.preventDefault();
    if (this.state.value === "open") {
      this.close();
    } else {
      this.open();
    }
  };

  updateBounds() {
    const rect = this.button.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const isMobile = viewportWidth <= 768;

    // Очищаем все классы
    this.content.classList.remove("top", "right-align", "mobile");
    this.content.style.left = "";
    this.content.style.right = "";
    this.content.style.top = "";

    if (isMobile) {
      // На мобильных открываем как попап по центру
      this.content.classList.add("mobile");
      this.content.style.setProperty("--tooltip-bound-left", `${rect.left}px`);
      this.content.style.setProperty("--tooltip-bound-top", `${rect.top}px`);
      this.content.style.setProperty("--tooltip-bound-bottom", `${rect.bottom}px`);
      this.content.style.setProperty("--tooltip-bound-right", `${rect.right}px`);
      return;
    }

    // На десктопе проверяем вертикальное позиционирование
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const offset = 20;

    if (!spaceBelow && spaceAbove > spaceBelow) {
      this.content.classList.add("top");
    } else if (this.content.offsetHeight + offset > spaceBelow) {
      this.content.classList.add("top");
    }

    // Проверяем горизонтальное позиционирование
    const contentWidth = this.content.offsetWidth;
    const fitsRight = rect.right + contentWidth <= viewportWidth;
    
    if (!fitsRight) {
      this.content.classList.add("right-align");
    }

    // Устанавливаем CSS переменные
    this.content.style.setProperty("--tooltip-bound-left", `${rect.left}px`);
    this.content.style.setProperty("--tooltip-bound-top", `${rect.top}px`);
    this.content.style.setProperty("--tooltip-bound-bottom", `${rect.bottom}px`);
    this.content.style.setProperty("--tooltip-bound-right", `${rect.right}px`);
  }

  open = () => {
    if (this.state.value === "open") return;
    this.state.value = "open";

    this.updateBounds();

    document.addEventListener("pointerdown", this.documentPointerDownEvent);
    document.addEventListener("pointerup", this.documentPointerUpEvent);
    this.content.removeEventListener("transitionend", this.transitionEnd);
  };

  isClickOnTooltip = (startNode: Element) => {
    if (startNode.isEqualNode(this.element)) return true;
    let node = startNode.parentNode;

    while (node) {
      if (node.isEqualNode(this.element)) return true;
      node = node.parentNode;
    }

    return false;
  };

  isSleep = false;

  documentPointerDownEvent = (ev: PointerEvent) => {
    if (this.isSleep) return;

    if (!ev.isTrusted) {
      this.isSleep = true;
      setTimeout(() => {
        this.isSleep = false;
      }, 40);
      return;
    }

    const t = ev.target as HTMLElement;

    // Проверяем, где началось нажатие
    this.isPointerDownInside = this.isClickOnTooltip(t);

    // Если нажатие началось вне тултипа, запускаем таймер для закрытия
    if (!this.isPointerDownInside) {
      this.closeTimeout = setTimeout(() => {
        this.close();
      }, 10);
    }
  };

  documentPointerUpEvent = () => {
    // Если нажатие началось внутри тултипа, отменяем закрытие
    if (this.isPointerDownInside) {
      if (this.closeTimeout) {
        clearTimeout(this.closeTimeout);
        this.closeTimeout = null;
      }
    }
    this.isPointerDownInside = false;
  };

  closeTimeout: number | null = null;

  transitionEnd = () => {
    if (this.state.value === "open") return;
    this.content.style.cssText = "";
    this.content.classList.remove("top");
    this.content.removeEventListener("transitionend", this.transitionEnd);
  };

  close = () => {
    if (this.state.value === "closed") return;
    this.state.value = "closed";

    // Удаляем обработчики pointer events
    document.removeEventListener("pointerdown", this.documentPointerDownEvent);
    document.removeEventListener("pointerup", this.documentPointerUpEvent);

    // Отменяем таймер закрытия
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
      this.closeTimeout = null;
    }

    this.content.removeEventListener("transitionend", this.transitionEnd);
    this.content.addEventListener("transitionend", this.transitionEnd);
  };
}
