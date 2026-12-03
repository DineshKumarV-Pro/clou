import '../../models/weather_dashboard.dart';

/// Shared formatting, weather-derivation, and utility helpers for CLOU.
abstract final class AppFormatters {
  /// Trims leading/trailing whitespace and returns `null` if empty.
  static String? normalizeQuery(String input) {
    final trimmed = input.trim();
    return trimmed.isEmpty ? null : trimmed;
  }

  /// Formats a temperature in Celsius (e.g. `30°`).
  static String temperature(double value) => '${value.round()}°';

  /// Capitalizes each word in a weather description (e.g. `scattered clouds`).
  static String titleCase(String text) {
    if (text.trim().isEmpty) return '';
    return text
        .trim()
        .split(RegExp(r'\s+'))
        .map(
          (word) => word.isEmpty
              ? ''
              : '${word[0].toUpperCase()}${word.substring(1).toLowerCase()}',
        )
        .join(' ');
  }

  /// Converts a Unix timestamp (seconds) into the location's local [DateTime].
  static DateTime toLocationDateTime(
    int unixSeconds, {
    int? timezoneOffsetSeconds,
  }) {
    final utc = DateTime.fromMillisecondsSinceEpoch(
      unixSeconds * 1000,
      isUtc: true,
    );
    return utc.add(Duration(seconds: timezoneOffsetSeconds ?? 0));
  }

  /// Formats a Unix timestamp as `HH:mm` (24-hour) in the location's timezone.
  static String formatTime(
    int unixSeconds, {
    int? timezoneOffsetSeconds,
  }) {
    final dt = toLocationDateTime(
      unixSeconds,
      timezoneOffsetSeconds: timezoneOffsetSeconds,
    );
    final hour = dt.hour.toString().padLeft(2, '0');
    final minute = dt.minute.toString().padLeft(2, '0');
    return '$hour:$minute';
  }

  /// Formats a Unix timestamp as short weekday + day (e.g. `Thu, Dec 3`).
  static String formatShortDate(
    int unixSeconds, {
    int? timezoneOffsetSeconds,
  }) {
    final dt = toLocationDateTime(
      unixSeconds,
      timezoneOffsetSeconds: timezoneOffsetSeconds,
    );
    const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return '${weekdays[dt.weekday - 1]}, ${months[dt.month - 1]} ${dt.day}';
  }

  /// Converts wind degrees (`0..360`) into an 8-point compass direction.
  static String windDirection(int? degrees) {
    if (degrees == null) return '';
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    final index = ((degrees % 360) / 45).round() % 8;
    return dirs[index];
  }

  /// Formats visibility in meters into a readable `km` or `m` string.
  static String visibility(int meters) {
    if (meters >= 1000) {
      final km = meters / 1000;
      return km % 1 == 0 ? '${km.toInt()} km' : '${km.toStringAsFixed(1)} km';
    }
    return '$meters m';
  }

  /// Maps OpenWeather AQI (`1..5`) to a human-readable category label.
  static String aqiCategory(int aqi) {
    return switch (aqi) {
      1 => 'Good',
      2 => 'Fair',
      3 => 'Moderate',
      4 => 'Poor',
      5 => 'Very Poor',
      _ => 'Unknown',
    };
  }

  /// Derives daily forecast summaries strictly from available 3-hour intervals.
  ///
  /// Returns an empty list if [forecast] is `null` or has no items.
  static List<DailyForecastSummary> deriveDailySummaries(
    ForecastData? forecast, {
    int? timezoneOffsetSeconds,
  }) {
    if (forecast == null || forecast.items.isEmpty) {
      return const [];
    }

    final grouped = <String, List<ForecastItem>>{};
    for (final item in forecast.items) {
      final dt = toLocationDateTime(
        item.dt,
        timezoneOffsetSeconds: timezoneOffsetSeconds,
      );
      final key =
          '${dt.year}-${dt.month.toString().padLeft(2, '0')}-${dt.day.toString().padLeft(2, '0')}';
      grouped.putIfAbsent(key, () => []).add(item);
    }

    final summaries = <DailyForecastSummary>[];
    for (final entry in grouped.entries) {
      final items = entry.value;
      var minTemp = items.first.main.tempMin;
      var maxTemp = items.first.main.tempMax;
      var maxPop = items.first.pop ?? 0.0;

      for (final item in items) {
        if (item.main.tempMin < minTemp) minTemp = item.main.tempMin;
        if (item.main.tempMax > maxTemp) maxTemp = item.main.tempMax;
        if ((item.pop ?? 0) > maxPop) maxPop = item.pop ?? 0;
      }

      // Pick the midday interval if available, otherwise the middle interval.
      final representative = items[items.length ~/ 2];

      summaries.add(
        DailyForecastSummary(
          dateKey: entry.key,
          dt: representative.dt,
          minTemp: minTemp,
          maxTemp: maxTemp,
          condition: representative.primaryCondition,
          intervalCount: items.length,
          maxPrecipitationProbability: maxPop > 0 ? maxPop : null,
        ),
      );
    }

    return summaries.take(5).toList(growable: false);
  }
}

/// Daily summary derived from a day's available 3-hour forecast intervals.
class DailyForecastSummary {
  const DailyForecastSummary({
    required this.dateKey,
    required this.dt,
    required this.minTemp,
    required this.maxTemp,
    required this.condition,
    required this.intervalCount,
    this.maxPrecipitationProbability,
  });

  final String dateKey;
  final int dt;
  final double minTemp;
  final double maxTemp;
  final WeatherCondition? condition;
  final int intervalCount;
  final double? maxPrecipitationProbability;

  /// OpenWeather 5-day/3-hour API provides up to 8 intervals per full day.
  bool get isPartialDay => intervalCount < 8;
}
