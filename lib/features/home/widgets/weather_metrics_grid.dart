import 'package:material_ui/material_ui.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/app_formatters.dart';
import '../../../models/weather_dashboard.dart';
import '../../../shared/widgets/clou_card.dart';

/// Section D: Balanced grid of available current weather metrics.
class WeatherMetricsGrid extends StatelessWidget {
  const WeatherMetricsGrid({
    super.key,
    required this.current,
  });

  final CurrentWeather current;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final metrics = _buildMetrics();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Weather Metrics',
          style: theme.textTheme.titleLarge,
        ),
        const SizedBox(height: AppConstants.spacingMd),
        LayoutBuilder(
          builder: (context, constraints) {
            final crossAxisCount = constraints.maxWidth >= 600 ? 3 : 2;
            return GridView.builder(
              itemCount: metrics.length,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: crossAxisCount,
                mainAxisSpacing: AppConstants.spacingSm,
                crossAxisSpacing: AppConstants.spacingSm,
                childAspectRatio: 1.48,
              ),
              itemBuilder: (context, index) => _MetricCard(item: metrics[index]),
            );
          },
        ),
      ],
    );
  }

  List<_MetricItem> _buildMetrics() {
    final items = <_MetricItem>[
      _MetricItem(
        label: 'Humidity',
        value: '${current.main.humidity}%',
        subtitle: current.main.humidity >= 70 ? 'Humid air' : 'Comfortable',
        icon: Icons.water_drop_outlined,
      ),
      if (current.wind != null)
        _MetricItem(
          label: 'Wind',
          value: '${current.wind!.speed.toStringAsFixed(1)} m/s',
          subtitle: current.wind!.deg != null
              ? 'Direction ${AppFormatters.windDirection(current.wind!.deg)}'
              : 'Surface wind',
          icon: Icons.air_rounded,
        ),
      _MetricItem(
        label: 'Pressure',
        value: '${current.main.pressure} hPa',
        subtitle: current.main.pressure >= 1013 ? 'High' : 'Low',
        icon: Icons.speed_rounded,
      ),
      if (current.visibility != null)
        _MetricItem(
          label: 'Visibility',
          value: AppFormatters.visibility(current.visibility!),
          subtitle: current.visibility! >= 8000 ? 'Clear view' : 'Reduced',
          icon: Icons.visibility_outlined,
        ),
      if (current.sunrise != null && current.sunset != null)
        _MetricItem(
          label: 'Sun Cycle',
          value: AppFormatters.formatTime(
            current.sunrise!,
            timezoneOffsetSeconds: current.timezoneOffsetSeconds,
          ),
          subtitle:
              'Sunset ${AppFormatters.formatTime(current.sunset!, timezoneOffsetSeconds: current.timezoneOffsetSeconds)}',
          icon: Icons.wb_twilight_rounded,
        ),
    ];

    return items;
  }
}

class _MetricItem {
  const _MetricItem({
    required this.label,
    required this.value,
    required this.subtitle,
    required this.icon,
  });

  final String label;
  final String value;
  final String subtitle;
  final IconData icon;
}

class _MetricCard extends StatelessWidget {
  const _MetricCard({required this.item});

  final _MetricItem item;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return ClouCard(
      borderRadius: 20,
      padding: const EdgeInsets.all(AppConstants.spacingMd),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              Icon(
                item.icon,
                size: 18,
                color: AppColors.skyBlue,
              ),
              const SizedBox(width: 6),
              Expanded(
                child: Text(
                  item.label,
                  style: theme.textTheme.labelMedium,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          Text(
            item.value,
            style: theme.textTheme.titleLarge,
            overflow: TextOverflow.ellipsis,
          ),
          Text(
            item.subtitle,
            style: theme.textTheme.bodyMedium?.copyWith(fontSize: 12),
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}
