import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'tertiary';

type ButtonProps = PressableProps & {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
};

export function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const backgroundColor =
    variant === 'primary'
      ? colors.accent
      : variant === 'secondary'
        ? colors.surfaceSecondary
        : 'transparent';

  const textColor =
    variant === 'primary'
      ? colors.textInverse
      : variant === 'tertiary'
        ? colors.accent
        : colors.textPrimary;

  const borderColor =
    variant === 'outline' ? colors.border : 'transparent';

  return (
    <Pressable
      {...props}
      disabled={isDisabled}
      style={(state) => {
        const customStyle =
          typeof style === 'function' ? style(state) : style;

        const { pressed } = state;
        return [
          {
            minHeight: 48,
            paddingHorizontal: spacing.xl,
            borderRadius: radius.lg,
            backgroundColor:
              pressed && variant === 'primary' ? colors.accentDark : backgroundColor,
            borderWidth: variant === 'outline' ? 1 : 0,
            borderColor,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: isDisabled ? 0.4 : pressed ? 0.9 : 1,
            transform: [{ scale: pressed && !isDisabled ? 0.98 : 1 }],
            flexDirection: 'row',
          },
          customStyle,
        ];
      }}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text
          style={{
            fontFamily: typography.fontFamily.semibold,
            color: textColor,
            fontSize: typography.fontSize.md,
            fontWeight: typography.fontWeight.semibold,
          }}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}