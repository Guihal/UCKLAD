import { debounce } from "ts-debounce";
import {
  AnimatorOnClasses,
  AnimatorOnClassesState,
  AnimatorOnClassesStatesReactive,
} from "./Animator/AnimatorOnClasses";
import { reactive } from "./reactive";

export type PopupOnAnimatedCallback = (
  popup: Popup,
  state: AnimatorOnClassesState,
) => void;
export type PopupOnTransitionEndCallback = (popup: Popup) => void;

export type PopupOptions = {
  element: HTMLElement;
  closeOnClick?: boolean;
  onAnimated?: PopupOnAnimatedCallback;
  onTransitionEnd?: PopupOnTransitionEndCallback;
};

export class Popup {
  id: string;
  animator: AnimatorOnClasses;
  element: HTMLElement;
  inner: HTMLElement;
  closeOnClick = true;
  // Pointer interaction state for outside-click handling (similar to Tooltip)
  isPointerDownInside = false;
  closeTimeout: number | null = null;
  // Simple sleep flag to debounce synthetic events (similar to Tooltip implementation)
  isSleep = false;
  // Animation frame for updating popup dimensions
  updateFrame: number | null = null;
  onAnimatedCallback: PopupOnAnimatedCallback = () => {};
  onTransitionEndCallback: PopupOnTransitionEndCallback = () => {};
  state: {
    value: "open" | "closed";
  } = reactive(
    {
      value: "closed",
    },
    (_, newValue, oldValue) => {
      this.element.classList.remove("open", "closed");
      this.element.classList.add(newValue);
    },
  );

  constructor(options: PopupOptions) {
    this.element = options.element;
    document.body.append(this.element);
    this.inner = this.element.childNodes[0] as HTMLElement;
    this.id = this.element.id;

    if (options.hasOwnProperty("closeOnClick")) {
      this.closeOnClick = options.closeOnClick;
    }

    if (options.hasOwnProperty("onAnimated")) {
      this.onAnimatedCallback = options.onAnimated;
    }

    if (options.hasOwnProperty("onTransitionEnd")) {
      this.onTransitionEndCallback = options.onTransitionEnd;
    }

    this.setAnimator();
    this.setEvents();
    this.hashChange();
    this.onTransitionEnd(this.animator);
  }

  onAnimated = (context: AnimatorOnClasses, state: AnimatorOnClassesState) => {
    context.element.classList.remove("hidden");

    this.onAnimatedCallback(this, state);
  };

  onTransitionEnd = (context: AnimatorOnClasses) => {
    if (context.state.value === "default") {
      context.element.classList.add("hidden");
    }

    this.onTransitionEndCallback(this);
  };

  setAnimator() {
    this.animator = new AnimatorOnClasses({
      element: this.element,
      onAnimate: this.onAnimated,
      onTransitionEnd: this.onTransitionEnd,
    });
  }

  hashChange = debounce(() => {
    if (location.hash === `#${this.id}`) {
      this.open();
    } else {
      this.close();
    }
  }, 25);

  setEvents = () => {
    window.addEventListener(
      "hashchange",
      () => {
        this.hashChange();
      },
      {
        passive: true,
      },
    );

    window.addEventListener(
      "popstate",
      () => {
        this.hashChange();
      },
      { passive: true },
    );
  };

  onEscape = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      this.close();
    }
  };

  // Detects pointer down inside popup area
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
    this.isPointerDownInside = this.isClickOnPopup(t);

    // If pointer down started on trigger link, skip closeTimeout — let onClick handle toggle
    if (t.closest(`[href="#${this.id}"]`)) {
      return;
    }

    // If pointer down started outside popup, schedule close
    if (!this.isPointerDownInside) {
      this.closeTimeout = setTimeout(() => {
        this.close();
      }, 10);
    }
  };

  // Pointer up resets the outside-click tracking
  documentPointerUpEvent = () => {
    if (this.isPointerDownInside) {
      if (this.closeTimeout) {
        window.clearTimeout(this.closeTimeout);
        this.closeTimeout = null;
      }
    }
    this.isPointerDownInside = false;
  };

  // Helper to determine if a node is inside this.popup
  isClickOnPopup = (startNode: Element) => {
    if (startNode.isEqualNode(this.element)) return true;
    let node: any = startNode.parentNode;
    while (node) {
      if (node.isEqualNode(this.element)) return true;
      node = node.parentNode;
    }
    return false;
  };

  // Update popup dimensions (head, footer, and content heights)
  updateDimensions = () => {
    const head = this.element.querySelector(".popup__head") as HTMLElement;
    const footer = this.element.querySelector(".popup__footer") as HTMLElement;

    const headHeight = head ? head.offsetHeight : 0;
    const footerHeight = footer ? footer.offsetHeight : 0;
    const popupHeight = this.element.offsetHeight;

    // Set CSS custom properties
    this.element.style.setProperty("--popup-head-height", `${headHeight}px`);
    this.element.style.setProperty(
      "--popup-footer-height",
      `${footerHeight}px`,
    );
    this.element.style.setProperty("--popup-height", `${popupHeight}px`);
  };

  // Start continuous dimension updates
  startDimensionUpdates = () => {
    const update = () => {
      this.updateDimensions();
      this.updateFrame = requestAnimationFrame(update);
    };
    update();
  };

  // Stop dimension updates
  stopDimensionUpdates = () => {
    if (this.updateFrame) {
      cancelAnimationFrame(this.updateFrame);
      this.updateFrame = null;
    }
  };

  onClick = (ev: MouseEvent) => {
    if (this.isSleep) return;

    if (!ev.isTrusted) {
      this.isSleep = true;
      setTimeout(() => {
        this.isSleep = false;
      }, 40);
      return;
    }

    if (!this.closeOnClick) return;

    const target = ev.target as HTMLElement;

    if (target.id === this.id || this.inner.isEqualNode(target)) {
      this.close();
      return;
    }

    if (target.closest(`[href="#${this.id}"]`)) {
      ev.preventDefault();
      ev.stopImmediatePropagation();

      if (this.state.value === "open") {
        this.close();
      } else {
        this.open();
      }

      return;
    }

    if (target.closest(`.popup__close`)) {
      if (this.animator.state.value === "animated") {
        setTimeout(() => {
          this.close();
        });
      }
    } else {
      const parent = target.closest(`.popup#${this.element.id}`);

      if (parent) return;

      this.close();
    }
  };

  close = () => {
    if (this.animator.state.value === "default") return;
    this.state.value = "closed";
    const hash = `#${this.id}`;

    if (hash === location.hash) {
      history.pushState(null, "", location.pathname + location.search);
    }

    // Stop dimension updates
    this.stopDimensionUpdates();

    this.animator.setState("default");

    document.removeEventListener("pointerdown", this.documentPointerDownEvent);
    document.removeEventListener("pointerup", this.documentPointerUpEvent);
    document.removeEventListener("keydown", this.onEscape);
    document.removeEventListener("click", this.onClick);
  };

  open = () => {
    if (this.animator.state.value === "animated") return;
    this.state.value = "open";
    const hash = `#${this.id}`;

    if (location.hash !== hash) {
      history.pushState(null, "", hash);
    }

    this.animator.setState("animated");

    // Start dimension updates
    this.startDimensionUpdates();

    // Pointer-based outside-click handling similar to Tooltip
    document.addEventListener("pointerdown", this.documentPointerDownEvent);
    document.addEventListener("pointerup", this.documentPointerUpEvent);

    document.addEventListener("click", this.onClick);
    document.addEventListener("keydown", this.onEscape);
  };
}
