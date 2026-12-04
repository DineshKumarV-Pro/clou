import {
  Text as NativeText,
  type TextProps,
} from 'react-native';

import { colors, typography } from '@/theme';

type TypographyProps = TextProps & {
  variant?: 'display' | 'heading' | 'title' | 'body' | 'caption';
  color?: string;
};

const variants = {
  display: {
    fontSize: typography.fontSize.display,
    fontWeight: typography.fontWeight.bold,
  },
  heading: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
  },
  body: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.regular,
  },
  caption: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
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