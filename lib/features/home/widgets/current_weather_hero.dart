import 'package:material_ui/material_ui.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/app_formatters.dart';
import '../../../models/weather_dashboard.dart';
import '../../../shared/widgets/clou_card.dart';
import '../../../shared/widgets/clou_weather_icon.dart';

/// Section B: Current weather hero with temperature, condition, feels-like,
/// and today's high/low when supported by available data.
class CurrentWeatherHero extends StatelessWidget {
  const CurrentWeatherHero({
    super.key,
    required this.dashboard,
  });

  final WeatherDashboard dashboard;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final disableAnimations = MediaQuery.disableAnimationsOf(context);
    final current = dashboard.current;
    final condition = current.primaryCondition;
    final gradient = _heroGradient(condition?.icon, isDark: isDark);

    final highLow = _resolveHighLow(dashboard);

    return ClouCard(
      gradient: gradient,
      borderColor: AppColors.atmosphereCyan.withValues(alpha: isDark ? 0.25 : 0.35),
      padding: const EdgeInsets.all(AppConstants.spacingLg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 5,
                ),
                decoration: BoxDecoration(
                  color: AppColors.surface.withValues(alpha: isDark ? 0.1 : 0.22),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  AppFormatters.formatShortDate(
                    current.dt,
                    timezoneOffsetSeconds: current.timezoneOffsetSeconds,
                  ),
                  style: theme.textTheme.labelMedium?.copyWith(
                    color: AppColors.surface,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              Text(
                dashboard.provider,
                style: theme.textTheme.labelMedium?.copyWith(
                  color: AppColors.surface.withValues(alpha: 0.8),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppConstants.spacingMd),
          Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    TweenAnimationBuilder<double>(
                      tween: Tween<double>(end: current.main.temp),
                      duration: disableAnimations
                          ? Duration.zero
                          : const Duration(milliseconds: 500),
                      curve: Curves.easeOutCubic,
                      builder: (context, value, _) {
                        return Text(
                          AppFormatters.temperature(value),
                          style: theme.textTheme.displayLarge?.copyWith(
                            fontSize: 64,
                            color: AppColors.surface,
                            fontWeight: FontWeight.w600,
                          ),
                        );
                      },
                    ),
                    const SizedBox(height: 4),
                    Text(
                      condition != null
                          ? AppFormatters.titleCase(condition.description)
                          : 'Current conditions',
                      style: theme.textTheme.titleLarge?.copyWith(
                        color: AppColors.surface,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                width: 82,
                height: 82,
                decoration: BoxDecoration(
                  color: AppColors.surface.withValues(alpha: isDark ? 0.1 : 0.18),
                  borderRadius: BorderRadius.circular(26),
                ),
                child: Center(
                  child: ClouWeatherIcon(
                    iconCode: condition?.icon,
                    size: 46,
                    color: AppColors.surface,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppConstants.spacingLg),
          Wrap(
            spacing: AppConstants.spacingMd,
            runSpacing: AppConstants.spacingXs,
            children: [
              Text(
                'Feels like ${AppFormatters.temperature(current.main.feelsLike)}',
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: AppColors.surface.withValues(alpha: 0.9),
                  fontWeight: FontWeight.w500,
                ),
              ),
              if (highLow != null)
                Text(
                  'H ${AppFormatters.temperature(highLow.max)}  •  L ${AppFormatters.temperature(highLow.min)}',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: AppColors.surface.withValues(alpha: 0.9),
                    fontWeight: FontWeight.w500,
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }

  /// Uses today's forecast intervals when available, or current min/max only
  /// when they differ meaningfully; avoids inventing values when unavailable.
  ({double min, double max})? _resolveHighLow(WeatherDashboard dashboard) {
    final daily = AppFormatters.deriveDailySummaries(
      dashboard.forecast,
      timezoneOffsetSeconds: dashboard.current.timezoneOffsetSeconds,
    );
    if (daily.isNotEmpty) {
      final today = daily.first;
      return (min: today.minTemp, max: today.maxTemp);
    }

    final min = dashboard.current.main.tempMin;
    final max = dashboard.current.main.tempMax;
    if ((max - min).abs() >= 0.5) {
      return (min: min, max: max);
    }
    return null;
  }

  LinearGradient _heroGradient(String? iconCode, {required bool isDark}) {
    final isNight = (iconCode ?? '').endsWith('n');
    if (isDark || isNight) {
      return const LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [
          AppColors.deepNavy,
          Color(0xFF1A4B7C),
        ],
      );
    }

    return const LinearGradient(
      begin: Alignment.topLeft,
      end: Alignment.bottomRight,
      colors: [
        AppColors.skyBlue,
        AppColors.deepNavy,
      ],
    );
  }
}
