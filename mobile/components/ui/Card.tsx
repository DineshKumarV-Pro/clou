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
                elevation: 3,
                shadowColor: '#000000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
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