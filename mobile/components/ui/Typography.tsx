import {
  Text as NativeText,
  type TextProps,
} from 'react-native';

import { colors, typography } from '@/theme';

type TypographyProps = TextProps & {
  variant?: 'display' | 'heading' | 'title' | 'body' | 'subtext' | 'caption' | 'overline';
  color?: string;
};

const variants = {
  display: {
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    fontWeight: '300' as const,
    letterSpacing: -2.16,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  heading: {
    fontFamily: typography.fontFamily.heading,
    fontSize: typography.fontSize['3xl'],
    fontWeight: '500' as const,
    letterSpacing: -0.3,
  },
  title: {
    fontFamily: typography.fontFamily.heading,
    fontSize: typography.fontSize.xl,
    fontWeight: '500' as const,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: typography.fontFamily.regular,
    fontSize: 15,
    fontWeight: typography.fontWeight.regular,
  },
  subtext: {
    fontFamily: typography.fontFamily.regular,
    fontSize: 13,
    fontWeight: typography.fontWeight.regular,
  },
  caption: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  overline: {
    fontFamily: typography.fontFamily.overline,
    fontSize: 11,
    fontWeight: typography.fontWeight.medium,
    letterSpacing: 1.32,
    textTransform: 'uppercase' as const,
  },
} as const;

export function Typography({
  variant = 'body',
  color = colors.textPrimary,
  style,
  ...props
}: TypographyProps) {
  return (
    <NativeText
      {...props}
      style={[
        {
          ...variants[variant],
          color,
          lineHeight:
            variants[variant].fontSize * typography.lineHeight.normal,
        },
        style,
      ]}
    />
  );
}