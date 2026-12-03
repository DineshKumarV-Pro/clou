import 'package:fl_chart/fl_chart.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/app_formatters.dart';
import '../../../models/weather_dashboard.dart';
import '../../../shared/widgets/clou_card.dart';
import '../../../shared/widgets/clou_weather_icon.dart';

/// Section C: 3-hour forecast timeline cards + smooth temperature trend chart.
class ForecastTimelineSection extends StatelessWidget {
  const ForecastTimelineSection({
    super.key,
    required this.forecast,
    this.timezoneOffsetSeconds,
  });

  final ForecastData? forecast;
  final int? timezoneOffsetSeconds;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final items = forecast?.items.take(8).toList(growable: false) ?? const [];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Forecast Timeline',
              style: theme.textTheme.titleLarge,
            ),
            if (items.isNotEmpty)
              Text(
                '3-hour intervals',
                style: theme.textTheme.labelMedium,
              ),
          ],
        ),
        const SizedBox(height: AppConstants.spacingMd),
        if (items.isEmpty)
          ClouCard(
            padding: const EdgeInsets.all(AppConstants.spacingMd),
            child: Row(
              children: [
                Icon(
                  Icons.schedule_rounded,
                  size: 20,
                  color: theme.textTheme.bodyMedium?.color,
                ),
                const SizedBox(width: AppConstants.spacingSm),
                Expanded(
                  child: Text(
                    '3-hour forecast timeline is currently unavailable.',
                    style: theme.textTheme.bodyMedium,
                  ),
                ),
              ],
            ),
          )
        else ...[
          _TemperatureTrendChart(
            items: items,
            timezoneOffsetSeconds: timezoneOffsetSeconds,
          ),
          const SizedBox(height: AppConstants.spacingMd),
          SizedBox(
            height: 128,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: items.length,
              separatorBuilder: (_, _) =>
                  const SizedBox(width: AppConstants.spacingSm),
              itemBuilder: (context, index) {
                final item = items[index];
                final time = AppFormatters.formatTime(
                  item.dt,
                  timezoneOffsetSeconds: timezoneOffsetSeconds,
                );
                final popPercent = item.pop != null && item.pop! > 0
                    ? '${(item.pop! * 100).round()}%'
                    : null;

                return SizedBox(
                  width: 86,
                  child: ClouCard(
                    borderRadius: 20,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 12,
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          time,
                          style: theme.textTheme.labelMedium?.copyWith(
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        ClouWeatherIcon(
                          iconCode: item.primaryCondition?.icon,
                          size: 28,
                        ),
                        Column(
                          children: [
                            Text(
                              AppFormatters.temperature(item.main.temp),
                              style: theme.textTheme.titleMedium,
                            ),
                            if (popPercent != null)
                              Text(
                                popPercent,
                                style: theme.textTheme.labelMedium?.copyWith(
                                  fontSize: 11,
                                  color: AppColors.skyBlue,
                                ),
                              ),
                          ],
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ],
    );
  }
}

class _TemperatureTrendChart extends StatelessWidget {
  const _TemperatureTrendChart({
    required this.items,
    this.timezoneOffsetSeconds,
  });

  final List<ForecastItem> items;
  final int? timezoneOffsetSeconds;

  @override
  Widget build(BuildContext context) {
    if (items.length < 2) return const SizedBox.shrink();

    final theme = Theme.of(context);
    final disableAnimations = MediaQuery.disableAnimationsOf(context);
    final spots = <FlSpot>[];
    var minTemp = items.first.main.temp;
    var maxTemp = items.first.main.temp;

    for (var i = 0; i < items.length; i++) {
      final temp = items[i].main.temp;
      if (temp < minTemp) minTemp = temp;
      if (temp > maxTemp) maxTemp = temp;
      spots.add(FlSpot(i.toDouble(), temp));
    }

    return ClouCard(
      padding: const EdgeInsets.fromLTRB(16, 18, 16, 10),
      child: SizedBox(
        height: 110,
        child: LineChart(
          LineChartData(
            minY: minTemp - 2,
            maxY: maxTemp + 2,
            gridData: const FlGridData(show: false),
            borderData: FlBorderData(show: false),
            titlesData: FlTitlesData(
              topTitles: const AxisTitles(
                sideTitles: SideTitles(showTitles: false),
              ),
              rightTitles: const AxisTitles(
                sideTitles: SideTitles(showTitles: false),
              ),
              leftTitles: const AxisTitles(
                sideTitles: SideTitles(showTitles: false),
              ),
              bottomTitles: AxisTitles(
                sideTitles: SideTitles(
                  showTitles: true,
                  interval: 2,
                  reservedSize: 22,
                  getTitlesWidget: (value, meta) {
                    final index = value.round();
                    if (index < 0 || index >= items.length) {
                      return const SizedBox.shrink();
                    }
                    return Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Text(
                        AppFormatters.formatTime(
                          items[index].dt,
                          timezoneOffsetSeconds: timezoneOffsetSeconds,
                        ),
                        style: theme.textTheme.labelMedium?.copyWith(
                          fontSize: 11,
                        ),
                      ),
                    );
                  },
                ),
              ),
            ),
            lineTouchData: LineTouchData(
              touchTooltipData: LineTouchTooltipData(
                getTooltipColor: (_) => AppColors.deepNavy,
                getTooltipItems: (touchedSpots) {
                  return touchedSpots
                      .map(
                        (spot) => LineTooltipItem(
                          AppFormatters.temperature(spot.y),
                          const TextStyle(
                            color: AppColors.surface,
                            fontWeight: FontWeight.w600,
                            fontSize: 12,
                          ),
                        ),
                      )
                      .toList();
                },
              ),
            ),
            lineBarsData: [
              LineChartBarData(
                spots: spots,
                isCurved: true,
                curveSmoothness: 0.35,
                color: AppColors.skyBlue,
                barWidth: 3,
                dotData: FlDotData(
                  show: true,
                  getDotPainter: (spot, percent, barData, index) =>
                      FlDotCirclePainter(
                    radius: 3,
                    color: AppColors.atmosphereCyan,
                    strokeWidth: 1.5,
                    strokeColor: AppColors.skyBlue,
                  ),
                ),
                belowBarData: BarAreaData(
                  show: true,
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      AppColors.atmosphereCyan.withValues(alpha: 0.28),
                      AppColors.atmosphereCyan.withValues(alpha: 0.0),
                    ],
                  ),
                ),
              ),
            ],
          ),
          duration: disableAnimations
              ? Duration.zero
              : const Duration(milliseconds: 450),
        ),
      ),
    );
  }
}
