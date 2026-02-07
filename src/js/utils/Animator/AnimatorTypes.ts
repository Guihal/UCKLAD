import { Animator } from './Animator';

export type AnimatorState = 'default' | 'animate' | 'end';

export type KeyframeAnimationOptionsByState = {
    default: KeyframeAnimationOptions;
    end: KeyframeAnimationOptions;
};

export type KeyframeByState = {
    default: Keyframe[];
    end: Keyframe[];
};

export type KeyframeProcess = (context: Animator, state: AnimatorState) => Keyframe[];

export type AnimatorOnAnimate = (context: Animator) => void;

export type AnimatorOptions = {
    element: HTMLElement;
    animationTiming: KeyframeAnimationOptions | KeyframeAnimationOptionsByState;
    keyframes: Keyframe[] | KeyframeByState;
    onAnimate?: AnimatorOnAnimate;
    keyframeProcess?: KeyframeProcess;
};
