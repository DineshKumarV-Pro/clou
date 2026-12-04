import React from 'react';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

export type ClouLogoVariant =
  | 'full'
  | 'reversed'
  | 'monochrome'
  | 'mark'
  | 'mark-reversed';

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
} as const;

export function ClouLogo({ variant = 'full', height = 32 }: ClouLogoProps) {
  const isMarkOnly = variant === 'mark' || variant === 'mark-reversed';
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

  const width = Math.round((height * 330) / 134);
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 18 330 134"
      accessibilityRole="image"
      accessibilityLabel="CLOU logo"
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
      <SvgText
        x={96}
        y={142}
        fontWeight="700"
        fontSize={150}
        letterSpacing={-3}
        fill={palette.text}
      >
        lou
      </SvgText>
    </Svg>
  );
}
