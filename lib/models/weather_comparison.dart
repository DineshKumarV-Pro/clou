/// Typed models for the CLOU `/api/weather/compare` response.
class WeatherComparison {
  const WeatherComparison({
    required this.openWeather,
    required this.tomorrowIo,
  });

  final ProviderComparisonEntry openWeather;
  final ProviderComparisonEntry tomorrowIo;

  factory WeatherComparison.fromJson(Map<String, dynamic> json) {
    return WeatherComparison(
      openWeather: ProviderComparisonEntry.fromJson(json['openWeather']),
      tomorrowIo: ProviderComparisonEntry.fromJson(json['tomorrowIo']),
    );
  }
}

class ProviderComparisonEntry {
  const ProviderComparisonEntry({
    this.data,
    this.error,
  });

  final Map<String, dynamic>? data;
  final String? error;

  bool get hasError => error != null && error!.isNotEmpty;

  factory ProviderComparisonEntry.fromJson(dynamic json) {
    if (json is! Map<String, dynamic>) {
      return const ProviderComparisonEntry(
        error: 'Unexpected provider payload.',
      );
    }

    final rawError = json['error'];
    if (rawError != null) {
      return ProviderComparisonEntry(error: rawError.toString());
    }

    return ProviderComparisonEntry(data: json);
  }
}
