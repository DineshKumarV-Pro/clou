import 'package:material_ui/material_ui.dart';

import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';

/// Consistent Material 3 surface card for the CLOU design system.
class ClouCard extends StatelessWidget {
  const ClouCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(AppConstants.spacingMd),
    this.gradient,
    this.backgroundColor,
    this.borderColor,
    this.borderRadius = AppConstants.radiusLg,
    this.onTap,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final Gradient? gradient;
  final Color? backgroundColor;
  final Color? borderColor;
  final double borderRadius;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final defaultBorder = isDark ? AppColors.darkBorder : AppColors.lightBorder;
    final effectiveRadius = BorderRadius.circular(borderRadius);

    final decoration = BoxDecoration(
      color: gradient == null
          ? (backgroundColor ?? theme.colorScheme.surface)
          : null,
      gradient: gradient,
      borderRadius: effectiveRadius,
      border: Border.all(
        color: borderColor ?? defaultBorder.withValues(alpha: 0.7),
      ),
      boxShadow: isDark
          ? null
          : [
              BoxShadow(
                color: AppColors.deepNavy.withValues(alpha: 0.04),
                blurRadius: 16,
                offset: const Offset(0, 6),
              ),
            ],
    );

    final content = Padding(
      padding: padding,
      child: child,
    );

    if (onTap == null) {
      return DecoratedBox(
        decoration: decoration,
        child: content,
      );
    }

    return Material(
      color: Colors.transparent,
      borderRadius: effectiveRadius,
      child: Ink(
        decoration: decoration,
        child: InkWell(
          onTap: onTap,
          borderRadius: effectiveRadius,
          child: content,
        ),
      ),
    );
  }
}
