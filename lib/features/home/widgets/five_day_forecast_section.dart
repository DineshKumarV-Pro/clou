import 'package:material_ui/material_ui.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/app_formatters.dart';
import '../../../models/weather_dashboard.dart';
import '../../../shared/widgets/clou_card.dart';
import '../../../shared/widgets/clou_weather_icon.dart';

/// Section F: Five-day forecast summary derived strictly from 3-hour intervals.
class FiveDayForecastSection extends StatelessWidget {
  const FiveDayForecastSection({
    super.key,
    required this.forecast,
    this.timezoneOffsetSeconds,
  });

  final ForecastData? forecast;
  final int? timezoneOffsetSeconds;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final summaries = AppFormatters.deriveDailySummaries(
      forecast,
      timezoneOffsetSeconds: timezoneOffsetSeconds,
    );

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              '5-Day Forecast',
              style: theme.textTheme.titleLarge,
            ),
            if (summaries.isNotEmpty)
              Text(
                'From 3-hour data',
                style: theme.textTheme.labelMedium,
              ),
          ],
        ),
        const SizedBox(height: AppConstants.spacingMd),
        if (summaries.isEmpty)
          ClouCard(
            child: Row(
              children: [
                Icon(
                  Icons.calendar_today_outlined,
                  size: 20,
                  color: theme.textTheme.bodyMedium?.color,
                ),
                const SizedBox(width: AppConstants.spacingSm),
                Expanded(
                  child: Text(
                    '5-day forecast summary is currently unavailable.',
                    style: theme.textTheme.bodyMedium,
                  ),
                ),
              ],
            ),
          )
        else
          ClouCard(
            padding: const EdgeInsets.symmetric(
              horizontal: AppConstants.spacingMd,
              vertical: AppConstants.spacingSm,
            ),
            child: Column(
              children: [
                for (var i = 0; i < summaries.length; i++) ...[
                  _DailyRow(
                    summary: summaries[i],
                    isFirst: i == 0,
                    timezoneOffsetSeconds: timezoneOffsetSeconds,
                  ),
                  if (i < summaries.length - 1)
                    Divider(
                      height: 1,
                      color: theme.colorScheme.outline.withValues(alpha: 0.45),
                    ),
                ],
              ],
            ),
          ),
      ],
    );
  }
}

class _DailyRow extends StatelessWidget {
  const _DailyRow({
    required this.summary,
    required this.isFirst,
    this.timezoneOffsetSeconds,
  });

  final DailyForecastSummary summary;
  final bool isFirst;
  final int? timezoneOffsetSeconds;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final dayLabel = isFirst
        ? 'Today'
        : AppFormatters.formatShortDate(
            summary.dt,
            timezoneOffsetSeconds: timezoneOffsetSeconds,
          );
    final popPercent = summary.maxPrecipitationProbability != null
        ? '${(summary.maxPrecipitationProbability! * 100).round()}%'
        : null;

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 12),
      child: Row(
        children: [
          Expanded(
            flex: 3,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  dayLabel,
                  style: theme.textTheme.titleMedium,
                ),
                if (summary.isPartialDay)
                  Text(
                    '${summary.intervalCount} of 8 intervals',
                    style: theme.textTheme.labelMedium?.copyWith(fontSize: 11),
                  ),
              ],
            ),
          ),
          ClouWeatherIcon(
            iconCode: summary.condition?.icon,
            size: 24,
          ),
          const SizedBox(width: AppConstants.spacingSm),
          SizedBox(
            width: 38,
            child: popPercent != null
                ? Text(
                    popPercent,
                    style: theme.textTheme.labelMedium?.copyWith(
                      color: AppColors.skyBlue,
                      fontWeight: FontWeight.w600,
                    ),
                    textAlign: TextAlign.end,
                  )
                : const SizedBox.shrink(),
          ),
          const Spacer(),
          Text(
            '${AppFormatters.temperature(summary.minTemp)} / ${AppFormatters.temperature(summary.maxTemp)}',
            style: theme.textTheme.titleMedium,
          ),
        ],
      ),
    );
  }
}
