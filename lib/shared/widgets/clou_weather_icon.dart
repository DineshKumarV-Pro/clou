import 'package:material_ui/material_ui.dart';

import '../../core/constants/app_colors.dart';

/// Maps OpenWeather condition/icon codes to crisp, theme-adaptive weather icons.
class ClouWeatherIcon extends StatelessWidget {
  const ClouWeatherIcon({
    super.key,
    required this.iconCode,
    this.size = 32,
    this.color,
  });

  final String? iconCode;
  final double size;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final resolved = _resolveIcon(iconCode, isDark: isDark);

    return Icon(
      resolved.icon,
      size: size,
      color: color ?? resolved.color,
    );
  }

  static ({IconData icon, Color color}) _resolveIcon(
    String? code, {
    required bool isDark,
  }) {
    final normalized = (code ?? '').trim();
    final isNight = normalized.endsWith('n');
    final prefix = normalized.length >= 2 ? normalized.substring(0, 2) : '';

    return switch (prefix) {
      '01' => isNight
          ? (
              icon: Icons.nights_stay_rounded,
              color: AppColors.atmosphereCyan,
            )
          : (
              icon: Icons.wb_sunny_rounded,
              color: const Color(0xFFF5A623),
            ),
      '02' => isNight
          ? (
              icon: Icons.nights_stay_outlined,
              color: AppColors.atmosphereCyan,
            )
          : (
              icon: Icons.wb_cloudy_rounded,
              color: AppColors.skyBlue,
            ),
      '03' || '04' => (
          icon: Icons.cloud_rounded,
          color: isDark ? AppColors.darkSecondaryText : AppColors.secondaryText,
        ),
      '09' || '10' => (
          icon: Icons.grain_rounded,
          color: AppColors.skyBlue,
        ),
      '11' => (
          icon: Icons.thunderstorm_rounded,
          color: const Color(0xFF7B61FF),
        ),
      '13' => (
          icon: Icons.ac_unit_rounded,
          color: AppColors.atmosphereCyan,
        ),
      '50' => (
          icon: Icons.foggy,
          color: isDark ? AppColors.darkSecondaryText : AppColors.secondaryText,
        ),
      _ => (
          icon: Icons.wb_cloudy_rounded,
          color: AppColors.skyBlue,
        ),
    };
  }
}
