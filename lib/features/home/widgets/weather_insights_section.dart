import 'package:material_ui/material_ui.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/app_formatters.dart';
import '../../../models/weather_dashboard.dart';
import '../../../shared/widgets/clou_card.dart';

/// Section G: Concise, factual observations derived strictly from live data.
class WeatherInsightsSection extends StatelessWidget {
  const WeatherInsightsSection({
    super.key,
    required this.dashboard,
  });

  final WeatherDashboard dashboard;

  @override
  Widget build(BuildContext context) {
    final insights = _deriveInsights(dashboard);
    if (insights.isEmpty) {
      return const SizedBox.shrink();
    }

    final theme = Theme.of(context);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Weather Insights',
          style: theme.textTheme.titleLarge,
        ),
        const SizedBox(height: AppConstants.spacingMd),
        ClouCard(
          child: Column(
            children: [
              for (var i = 0; i < insights.length; i++) ...[
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(
                      insights[i].icon,
                      size: 18,
                      color: AppColors.skyBlue,
                    ),
                    const SizedBox(width: AppConstants.spacingSm),
                    Expanded(
                      child: Text(
                        insights[i].text,
                        style: theme.textTheme.bodyLarge?.copyWith(
                          fontSize: 14,
                          height: 1.45,
                        ),
                      ),
                    ),
                  ],
                ),
                if (i < insights.length - 1)
                  const SizedBox(height: AppConstants.spacingSm),
              ],
            ],
          ),
        ),
      ],
    );
  }

  List<({IconData icon, String text})> _deriveInsights(
    WeatherDashboard dashboard,
  ) {
    final items = <({IconData icon, String text})>[];
    final current = dashboard.current;
    final feelsDiff = current.main.feelsLike - current.main.temp;

    if (feelsDiff >= 2.0) {
      items.add((
        icon: Icons.thermostat_rounded,
        text:
            'Humidity at ${current.main.humidity}% makes it feel ${feelsDiff.round()}° warmer than the ${AppFormatters.temperature(current.main.temp)} air temperature.',
      ));
    } else if (current.main.humidity >= 75) {
      items.add((
        icon: Icons.water_drop_outlined,
        text: 'Relative humidity is elevated at ${current.main.humidity}%.',
      ));
    }

    final wind = current.wind;
    if (wind != null && wind.speed >= 5.5) {
      final dir = AppFormatters.windDirection(wind.deg);
      final dirText = dir.isNotEmpty ? ' from the $dir' : '';
      items.add((
        icon: Icons.air_rounded,
        text:
            'Noticeable breeze at ${wind.speed.toStringAsFixed(1)} m/s$dirText.',
      ));
    }

    final forecastItems = dashboard.forecast?.items.take(4) ?? const [];
    final rainyInterval = forecastItems.where((e) => (e.pop ?? 0) >= 0.4).toList();
    if (rainyInterval.isNotEmpty) {
      final nextRain = rainyInterval.first;
      final time = AppFormatters.formatTime(
        nextRain.dt,
        timezoneOffsetSeconds: current.timezoneOffsetSeconds,
      );
      items.add((
        icon: Icons.grain_rounded,
        text:
            '${(nextRain.pop! * 100).round()}% precipitation chance expected around $time.',
      ));
    }

    final aqi = dashboard.airQuality?.current?.aqi;
    if (aqi != null) {
      final label = AppFormatters.aqiCategory(aqi).toLowerCase();
      items.add((
        icon: Icons.eco_outlined,
        text: 'Air quality is $label (AQI $aqi on the 1–5 index).',
      ));
    }

    return items.take(3).toList(growable: false);
  }
}
