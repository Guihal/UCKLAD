import { reactive } from '../reactive';

export type AnimatorOnClassesState = 'default' | 'animated';

export type AnimatorOnClassesStatesReactive = {
    value: AnimatorOnClassesState;
};

export type AnimatorOnClassesOptions = {
    element: HTMLElement;
    onTransitionEnd?: (context: AnimatorOnClasses, state: AnimatorOnClassesStatesReactive) => void;
    onAnimate?: (context: AnimatorOnClasses, state: AnimatorOnClassesState) => void;
};

export class AnimatorOnClasses {
    state: AnimatorOnClassesStatesReactive = reactive({ value: 'default' }, () => {
        this.element.classList.remove(...this.classNamesArray);
        this.element.classList.add(this.state.value);
    });
    element: HTMLElement;
    classNames = {
        default: 'default',
        animated: 'animated',
    };
    isTransitionStart = false;
    classNamesArray = Object.values(this.classNames);
    onTransitionEnd = (context: AnimatorOnClasses, state: AnimatorOnClassesStatesReactive) => {};
    onAnimate = (context: AnimatorOnClasses, state: AnimatorOnClassesState) => {};

    constructor(options: AnimatorOnClassesOptions) {
        this.element = options.element;

        if (options.hasOwnProperty('onTransitionEnd')) {
            this.onTransitionEnd = options.onTransitionEnd;
        }

        if (options.hasOwnProperty('onAnimate')) {
            this.onAnimate = options.onAnimate;
        }

        this.setEvent();
        this.setState(this.state.value);
    }

    transitionEvent = () => {
        if (this.isTransitionStart) return;
        this.isTransitionStart = true;
        this.onTransitionEnd(this, this.state);

        requestAnimationFrame(() => (this.isTransitionStart = false));
    };

    setEvent() {
        this.element.addEventListener('transitionend', this.transitionEvent, {
            passive: true,
        });
    }

    setState = (state: AnimatorOnClassesState) => {
        this.onAnimate(this, state);
        requestAnimationFrame(() => {
            this.state.value = state;
        });
    };
}
