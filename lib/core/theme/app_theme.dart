import 'package:material_ui/material_ui.dart';

import '../constants/app_colors.dart';
import '../constants/app_constants.dart';
import 'app_typography.dart';

/// Centralized light and dark theme definitions for CLOU.
abstract final class AppTheme {
  static ThemeData get light {
    final colorScheme = const ColorScheme.light(
      primary: AppColors.skyBlue,
      onPrimary: AppColors.surface,
      secondary: AppColors.atmosphereCyan,
      onSecondary: AppColors.deepNavy,
      tertiary: AppColors.deepNavy,
      onTertiary: AppColors.surface,
      surface: AppColors.surface,
      onSurface: AppColors.primaryText,
      outline: AppColors.lightBorder,
    );

    return _buildTheme(
      colorScheme: colorScheme,
      scaffoldBackground: AppColors.lightBackground,
      primaryText: AppColors.primaryText,
      secondaryText: AppColors.secondaryText,
      cardBorder: AppColors.lightBorder,
    );
  }

  static ThemeData get dark {
    final colorScheme = const ColorScheme.dark(
      primary: AppColors.atmosphereCyan,
      onPrimary: AppColors.darkBackground,
      secondary: AppColors.skyBlue,
      onSecondary: AppColors.darkBackground,
      tertiary: AppColors.deepNavy,
      onTertiary: AppColors.darkPrimaryText,
      surface: AppColors.darkSurface,
      onSurface: AppColors.darkPrimaryText,
      outline: AppColors.darkBorder,
    );

    return _buildTheme(
      colorScheme: colorScheme,
      scaffoldBackground: AppColors.darkBackground,
      primaryText: AppColors.darkPrimaryText,
      secondaryText: AppColors.darkSecondaryText,
      cardBorder: AppColors.darkBorder,
    );
  }

  static ThemeData _buildTheme({
    required ColorScheme colorScheme,
    required Color scaffoldBackground,
    required Color primaryText,
    required Color secondaryText,
    required Color cardBorder,
  }) {
    final textTheme = AppTypography.textTheme(primaryText, secondaryText);

    return ThemeData(
      useMaterial3: true,
      fontFamily: AppTypography.fontFamily,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: scaffoldBackground,
      textTheme: textTheme,
      appBarTheme: AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        foregroundColor: primaryText,
        titleTextStyle: textTheme.titleLarge,
      ),
      cardTheme: CardThemeData(
        color: colorScheme.surface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppConstants.radiusLg),
          side: BorderSide(color: cardBorder),
        ),
      ),
    );
  }
}
