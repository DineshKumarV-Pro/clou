import 'package:material_ui/material_ui.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/app_formatters.dart';
import '../../../models/weather_dashboard.dart';
import '../../../shared/widgets/clou_card.dart';

/// Section E: Air Quality Index indicator, category, and available pollutants.
class AirQualitySection extends StatelessWidget {
  const AirQualitySection({
    super.key,
    required this.airQuality,
  });

  final AirQualityData? airQuality;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final reading = airQuality?.current;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Air Quality',
          style: theme.textTheme.titleLarge,
        ),
        const SizedBox(height: AppConstants.spacingMd),
        if (reading == null)
          ClouCard(
            child: Row(
              children: [
                Icon(
                  Icons.air_rounded,
                  size: 20,
                  color: theme.textTheme.bodyMedium?.color,
                ),
                const SizedBox(width: AppConstants.spacingSm),
                Expanded(
                  child: Text(
                    'Air-quality readings are currently unavailable.',
                    style: theme.textTheme.bodyMedium,
                  ),
                ),
              ],
            ),
          )
        else
          _AirQualityCard(reading: reading),
      ],
    );
  }
}

class _AirQualityCard extends StatelessWidget {
  const _AirQualityCard({required this.reading});

  final AirQualityReading reading;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final category = AppFormatters.aqiCategory(reading.aqi);
    final accent = _aqiColor(reading.aqi);
    final progress = (reading.aqi.clamp(1, 5)) / 5.0;
    final pollutants = _availablePollutants(reading.components);

    return ClouCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Text(
                    'AQI ${reading.aqi}',
                    style: theme.textTheme.headlineMedium,
                  ),
                  const SizedBox(width: AppConstants.spacingSm),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: accent.withValues(alpha: 0.14),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      category,
                      style: theme.textTheme.labelMedium?.copyWith(
                        color: accent,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
              Text(
                'Scale 1–5',
                style: theme.textTheme.labelMedium,
              ),
            ],
          ),
          const SizedBox(height: AppConstants.spacingMd),
          ClipRRect(
            borderRadius: BorderRadius.circular(6),
            child: LinearProgressIndicator(
              value: progress,
              minHeight: 7,
              backgroundColor: theme.colorScheme.outline.withValues(alpha: 0.35),
              valueColor: AlwaysStoppedAnimation<Color>(accent),
            ),
          ),
          if (pollutants.isNotEmpty) ...[
            const SizedBox(height: AppConstants.spacingMd),
            Wrap(
              spacing: AppConstants.spacingSm,
              runSpacing: AppConstants.spacingSm,
              children: pollutants
                  .map(
                    (entry) => Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 8,
                      ),
                      decoration: BoxDecoration(
                        color: theme.scaffoldBackgroundColor,
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            entry.label,
                            style: theme.textTheme.labelMedium?.copyWith(
                              fontSize: 11,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            entry.value,
                            style: theme.textTheme.titleMedium?.copyWith(
                              fontSize: 14,
                            ),
                          ),
                        ],
                      ),
                    ),
                  )
                  .toList(),
            ),
          ],
        ],
      ),
    );
  }

  List<({String label, String value})> _availablePollutants(
    AirQualityComponents c,
  ) {
    final list = <({String label, String value})>[];
    void addIfPresent(String label, double? v) {
      if (v != null) {
        list.add((label: label, value: '${v.toStringAsFixed(1)} µg/m³'));
      }
    }

    addIfPresent('PM2.5', c.pm25);
    addIfPresent('PM10', c.pm10);
    addIfPresent('O₃', c.o3);
    addIfPresent('NO₂', c.no2);
    addIfPresent('SO₂', c.so2);
    addIfPresent('CO', c.co);
    return list;
  }

  Color _aqiColor(int aqi) {
    return switch (aqi) {
      1 => const Color(0xFF2EB872),
      2 => AppColors.atmosphereCyan,
      3 => const Color(0xFFE5A93B),
      4 => const Color(0xFFE67E22),
      5 => const Color(0xFFE05252),
      _ => AppColors.skyBlue,
    };
  }
}
