import { reactive } from '../reactive';
import { AnimatorOnAnimate, AnimatorOptions, AnimatorState, KeyframeProcess } from './AnimatorTypes';

export class Animator {
    state: {
        value: AnimatorState;
    } = reactive({ value: 'default' }, () => {});

    statePrefered: Exclude<AnimatorState, 'animation'> = 'default';
    time = Date.now();
    element: HTMLElement;
    keyframes: {
        default: Keyframe[];
        end: Keyframe[];
    };
    keyframeOptions: {
        default: KeyframeAnimationOptions;
        end: KeyframeAnimationOptions;
    };
    classNames = {
        default: 'animator--default',
        animate: 'animator--animation-process',
        end: 'animator--end',
    };
    onAnimate: AnimatorOnAnimate = (context: this) => {};
    keyframeProcess: KeyframeProcess = (context, state) => {
        return context.keyframes[state];
    };

    animation: Animation | null = null;

    constructor(options: AnimatorOptions) {
        this.element = options.element;
        this.keyframes = this.getKeyframesForOptions(options);
        this.keyframeOptions = this.getKeyFrameOptionsForOptions(options);
        if (options.hasOwnProperty('onAnimate')) {
            this.onAnimate = options.onAnimate;
        }
        if (options.hasOwnProperty('keyframeProcess')) {
            this.keyframeProcess = options.keyframeProcess;
        }

        this.setClassNames();
    }

    getKeyFrame = (state: AnimatorState) => {
        return this.keyframeProcess(this, state);
    };

    getKeyframesForOptions(options: AnimatorOptions) {
        if (options.keyframes.hasOwnProperty('default')) {
            return options.keyframes as typeof this.keyframes;
        } else {
            const keyframe = options.keyframes as Keyframe[];
            return {
                default: keyframe,
                end: keyframe,
            };
        }
    }

    getKeyFrameOptionsForOptions(options: AnimatorOptions) {
        if (options.animationTiming.hasOwnProperty('default')) {
            return options.animationTiming as typeof this.keyframeOptions;
        } else {
            const opt = options.animationTiming as KeyframeAnimationOptions;

            return {
                default: opt,
                end: opt,
            };
        }
    }

    onFinish = () => {
        this.state.value = this.statePrefered;
        this.setClassNames();
    };

    setClassNames() {
        for (const key in this.classNames) {
            this.element.classList.remove(this.classNames[key]);
        }

        this.element.classList.add(this.classNames[this.state.value]);
    }

    animate(state: AnimatorState) {
        if (this.statePrefered === state) return;
        this.animation?.removeEventListener('finish', this.onFinish);

        this.onAnimate(this);
        this.state.value = 'animate';
        this.setClassNames();

        const keyframe = this.getKeyFrame(state);
        const opt = this.getOptionsForAnimation(state);

        this.animation = this.element.animate(keyframe, opt);
        this.animation.addEventListener('finish', this.onFinish);
        this.time = Date.now();
        this.statePrefered = state;
    }

    getOptionsForAnimation(state: AnimatorState) {
        const options = this.keyframeOptions[state];

        if (options.hasOwnProperty('duration')) {
            options.duration = Math.min(options.duration, Date.now() - this.time);
        }

        return options;
    }

    // watcher(context: Animator) {
    //     return context.onWatch;
    // }
}
