import React from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';

export type ClouLogoVariant =
  | 'full'
  | 'reversed'
  | 'monochrome'
  | 'mark'
  | 'mark-reversed'
  | 'mark-monochrome';

interface ClouLogoProps {
  variant?: ClouLogoVariant;
  height?: number;
}

const PALETTE = {
  full: {
    outer: '#0B1F4B',
    inner: '#2563EB',
    core: '#F97316',
    text: '#0B1F4B',
  },
  reversed: {
    outer: '#FFFFFF',
    inner: '#93C5FD',
    core: '#FDBA74',
    text: '#FFFFFF',
  },
  monochrome: {
    outer: '#0B1F4B',
    inner: '#0B1F4B',
    core: '#0B1F4B',
    text: '#0B1F4B',
  },
  mark: {
    outer: '#0B1F4B',
    inner: '#2563EB',
    core: '#F97316',
    text: '#0B1F4B',
  },
  'mark-reversed': {
    outer: '#FFFFFF',
    inner: '#93C5FD',
    core: '#FDBA74',
    text: '#FFFFFF',
  },
  'mark-monochrome': {
    outer: '#46547A',
    inner: '#46547A',
    core: '#46547A',
    text: '#46547A',
  },
} as const;

const L_PATH = 'M61 0V757H192V0Z';
const O_PATH =
  'M327 -12Q247 -12 181.5 25.0Q116 62 77.5 126.0Q39 190 39 272Q39 354 77.5 418.0Q116 482 181.0 519.0Q246 556 327 556Q407 556 472.0 519.0Q537 482 575.5 418.5Q614 355 614 272Q614 190 575.0 126.0Q536 62 471.0 25.0Q406 -12 327 -12ZM327 108Q371 108 404.5 129.0Q438 150 457.5 187.5Q477 225 477 272Q477 320 457.5 356.5Q438 393 404.5 414.5Q371 436 327 436Q282 436 248.0 414.5Q214 393 194.5 356.5Q175 320 175 272Q175 225 194.5 187.5Q214 150 248.0 129.0Q282 108 327 108Z';
const U_PATH =
  'M255 -12Q192 -12 145.5 16.0Q99 44 74.5 94.0Q50 144 50 211V544H181V222Q181 188 194.5 162.5Q208 137 233.5 122.5Q259 108 291.0 108.0Q323 108 348.0 122.5Q373 137 387.0 163.0Q401 189 401 225V544H532V0H408V65Q389 32 357 13Q313 -12 255 -12Z';

export function ClouLogo({ variant = 'full', height = 32 }: ClouLogoProps) {
  const isMarkOnly =
    variant === 'mark' ||
    variant === 'mark-reversed' ||
    variant === 'mark-monochrome';
  const palette = PALETTE[variant];

  if (isMarkOnly) {
    const width = Math.round((height * 102) / 121);
    return (
      <Svg
        width={width}
        height={height}
        viewBox="-1 26 102 121"
        accessibilityRole="image"
        accessibilityLabel="CLOU mark"
      >
        <G fill="none" strokeWidth={18}>
          <Path
            d="M91.8 48.6A49.5 49.5 0 1 0 91.8 124.4"
            stroke={palette.outer}
            strokeLinecap="butt"
          />
          <Path
            d="M76.4 67A25.5 25.5 0 1 0 76.4 106"
            stroke={palette.inner}
          />
        </G>
        <Circle
          cx={60}
          cy={86.5}
          r={8}
          fill="none"
          stroke={palette.core}
          strokeWidth={6}
        />
      </Svg>
    );
  }

  const width = Math.round((height * 316) / 128);
  return (
    <Svg
      width={width}
      height={height}
      viewBox="-4 22 316 128"
      accessibilityRole="image"
      accessibilityLabel="CLOU logo"
    >
      <G fill="none" strokeWidth={18}>
        <Path
          d="M91.8 48.6A49.5 49.5 0 1 0 91.8 124.4"
          stroke={palette.outer}
        />
        <Path
          d="M76.4 67A25.5 25.5 0 1 0 76.4 106"
          stroke={palette.inner}
        />
      </G>
      <Circle
        cx={60}
        cy={86.5}
        r={8}
        fill="none"
        stroke={palette.core}
        strokeWidth={6}
      />
      <G fill={palette.text}>
        <Path transform="translate(98 142) scale(0.15 -0.15)" d={L_PATH} />
        <Path transform="translate(132.8 142) scale(0.15 -0.15)" d={O_PATH} />
        <Path transform="translate(227.6 142) scale(0.15 -0.15)" d={U_PATH} />
      </G>
    </Svg>
  );
}
