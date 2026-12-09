import {
  View,
  type ViewProps,
} from 'react-native';

import { colors, radius, spacing } from '@/theme';

type CardProps = ViewProps & {
  elevated?: boolean;
};

export function Card({
  children,
  elevated = false,
  style,
  ...props
}: CardProps) {
  return (
    <View
      {...props}
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius['2xl'],
          padding: spacing.xl,
          borderWidth: elevated ? 0 : 1,
          borderColor: colors.border,
          ...(elevated
            ? {
                elevation: 4,
                shadowColor: colors.brandNavy,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.14,
                shadowRadius: 24,
              }
            : {}),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}