import {
  AnimatorOnClasses,
  AnimatorOnClassesState,
} from "./Animator/AnimatorOnClasses";
import { reactive } from "./reactive";

export type AccordionOptions = {
  element: HTMLElement;
  btn: HTMLElement;
  content: HTMLElement;
  contentInner: HTMLElement;
  id?: string | undefined;
  onClick?: (context: Accordion, ev: MouseEvent) => boolean;
};

export type AccordionState = {
  value: "open" | "close";
};

const accordions: Record<string, Accordion[]> = {};

export class Accordion {
  animator: AnimatorOnClasses;
  element: HTMLElement;
  content: HTMLElement;
  btn: HTMLElement;
  contentInner: HTMLElement;
  id: string | undefined;
  onClick: (context: Accordion, ev: MouseEvent) => boolean = () => true;

  state: AccordionState = reactive(
    {
      value: "close",
    },
    this.set.bind(this),
  );

  constructor(options: AccordionOptions) {
    this.element = options.element;
    this.btn = options.btn;
    this.content = options.content;
    this.contentInner = options.contentInner;
    this.id = options.id;
    if (this.element.classList.contains("accordion--disabled")) {
      this.set();
      return;
    }
    this.setAnimator();
    this.setEvent();
    this.setInAccrodions();

    if (options.onClick) {
      this.onClick = options.onClick;
    }
  }

  set() {
    if (this.state.value === "open") {
      this.open(false);
    } else {
      this.close(false);
    }
  }

  setInAccrodions() {
    if (!this.id) return;

    if (!accordions[this.id]) {
      accordions[this.id] = [this];
    } else {
      accordions[this.id].push(this);
    }
  }

  hideAnotherAccordions() {
    if (!this.id) return;
    accordions[this.id].forEach((accordion) => {
      if (accordion === this) return;
      accordion.close();
    });
  }

  setEvent = () => {
    this.btn.addEventListener("click", (ev) => {
      if (!this.onClick(this, ev)) return;
      if (this.state.value === "open") {
        this.state.value = "close";
      } else {
        this.state.value = "open";
      }
    });
  };

  onAnimated = (context: AnimatorOnClasses, state: AnimatorOnClassesState) => {
    context.element.classList.remove("hidden");

    // this.onAnimatedCallback(this, state);
  };

  onTransitionEnd = (context: AnimatorOnClasses) => {
    if (context.state.value === "default") {
      context.element.classList.add("hidden");
    } else {
      context.element.classList.add("accordion--auto-height");
    }

    // this.onTransitionEndCallback(this);
  };

  open = (isCheck = true) => {
    if (isCheck) {
      if (this.state.value === "open") return;
    }
    this.state.value = "open";
    this.animator?.setState("animated");
    this.element.classList.add("accordion--open");
    this.hideAnotherAccordions();

    requestAnimationFrame(() => {
      this.setHeight();
    });
  };

  close = (isCheck = true) => {
    if (isCheck) {
      if (this.state.value === "close") return;
    }

    this.state.value = "close";
    this.animator?.setState("default");
    this.element.classList.remove("accordion--open");
  };

  setHeight = () => {
    const bounds = this.contentInner.getBoundingClientRect();
    this.element.style.setProperty(
      "--accordion-content-height",
      `${bounds.height}px`,
    );
  };

  setAnimator() {
    this.animator = new AnimatorOnClasses({
      element: this.content,
      onAnimate: this.onAnimated,
      onTransitionEnd: this.onTransitionEnd,
    });
  }
}
