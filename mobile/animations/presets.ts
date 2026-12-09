import { Easing, type WithSpringConfig, type WithTimingConfig } from 'react-native-reanimated';

export const PRESS_SCALE = 0.98;

export const MOTION_MS = {
  tap: 120,
  standard: 220,
  emphasis: 360,
} as const;

export const CLOU_EASING = Easing.bezier(0.2, 0, 0, 1);

export const snappySpring: WithSpringConfig = {
  damping: 18,
  stiffness: 280,
  mass: 0.8,
};

export const gentleSpring: WithSpringConfig = {
  damping: 22,
  stiffness: 160,
  mass: 1,
};

export const shimmerTiming: WithTimingConfig = {
  duration: 1300,
  easing: Easing.inOut(Easing.ease),
};

export const ambientTiming: WithTimingConfig = {
  duration: 2400,
  easing: Easing.inOut(Easing.sin),
};
