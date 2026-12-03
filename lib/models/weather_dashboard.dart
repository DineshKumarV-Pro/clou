/// Typed models for the CLOU `/api/weather` dashboard response.
class WeatherDashboard {
  const WeatherDashboard({
    required this.location,
    required this.current,
    required this.forecast,
    required this.airQuality,
    required this.warnings,
    required this.provider,
  });

  final WeatherLocation location;
  final CurrentWeather current;
  final ForecastData? forecast;
  final AirQualityData? airQuality;
  final List<String> warnings;
  final String provider;

  bool get hasWarnings => warnings.isNotEmpty;

  factory WeatherDashboard.fromJson(Map<String, dynamic> json) {
    final rawForecast = json['forecast'];
    final rawAirQuality = json['airQuality'];
    final rawWarnings = json['warnings'];

    return WeatherDashboard(
      location: WeatherLocation.fromJson(
        _asMap(json['location'], fieldName: 'location'),
      ),
      current: CurrentWeather.fromJson(
        _asMap(json['current'], fieldName: 'current'),
      ),
      forecast: rawForecast is Map<String, dynamic>
          ? ForecastData.fromJson(rawForecast)
          : null,
      airQuality: rawAirQuality is Map<String, dynamic>
          ? AirQualityData.fromJson(rawAirQuality)
          : null,
      warnings: rawWarnings is List
          ? rawWarnings.map((item) => item.toString()).toList(growable: false)
          : const [],
      provider: json['provider']?.toString() ?? 'OpenWeather',
    );
  }
}

class WeatherLocation {
  const WeatherLocation({
    required this.name,
    required this.country,
    required this.coordinates,
  });

  final String name;
  final String country;
  final WeatherCoordinates coordinates;

  factory WeatherLocation.fromJson(Map<String, dynamic> json) {
    return WeatherLocation(
      name: json['name']?.toString() ?? '',
      country: json['country']?.toString() ?? '',
      coordinates: WeatherCoordinates.fromJson(
        _asMap(json['coordinates'], fieldName: 'coordinates'),
      ),
    );
  }
}

class WeatherCoordinates {
  const WeatherCoordinates({
    required this.lat,
    required this.lon,
  });

  final double lat;
  final double lon;

  factory WeatherCoordinates.fromJson(Map<String, dynamic> json) {
    return WeatherCoordinates(
      lat: _toDouble(json['lat']) ?? 0,
      lon: _toDouble(json['lon']) ?? 0,
    );
  }
}

class CurrentWeather {
  const CurrentWeather({
    required this.name,
    required this.dt,
    required this.main,
    required this.weather,
    required this.wind,
    required this.cloudsAll,
    required this.visibility,
    required this.timezoneOffsetSeconds,
    required this.sunrise,
    required this.sunset,
  });

  final String name;
  final int dt;
  final MainWeatherMetrics main;
  final List<WeatherCondition> weather;
  final WindInfo? wind;
  final int? cloudsAll;
  final int? visibility;
  final int? timezoneOffsetSeconds;
  final int? sunrise;
  final int? sunset;

  WeatherCondition? get primaryCondition =>
      weather.isNotEmpty ? weather.first : null;

  factory CurrentWeather.fromJson(Map<String, dynamic> json) {
    final rawWeather = json['weather'];
    final rawClouds = json['clouds'];
    final rawSys = json['sys'];
    final rawWind = json['wind'];

    return CurrentWeather(
      name: json['name']?.toString() ?? '',
      dt: _toInt(json['dt']) ?? 0,
      main: MainWeatherMetrics.fromJson(
        _asMap(json['main'], fieldName: 'current.main'),
      ),
      weather: rawWeather is List
          ? rawWeather
              .whereType<Map<String, dynamic>>()
              .map(WeatherCondition.fromJson)
              .toList(growable: false)
          : const [],
      wind: rawWind is Map<String, dynamic> ? WindInfo.fromJson(rawWind) : null,
      cloudsAll: rawClouds is Map<String, dynamic>
          ? _toInt(rawClouds['all'])
          : null,
      visibility: _toInt(json['visibility']),
      timezoneOffsetSeconds: _toInt(json['timezone']),
      sunrise: rawSys is Map<String, dynamic> ? _toInt(rawSys['sunrise']) : null,
      sunset: rawSys is Map<String, dynamic> ? _toInt(rawSys['sunset']) : null,
    );
  }
}

class MainWeatherMetrics {
  const MainWeatherMetrics({
    required this.temp,
    required this.feelsLike,
    required this.tempMin,
    required this.tempMax,
    required this.pressure,
    required this.humidity,
  });

  final double temp;
  final double feelsLike;
  final double tempMin;
  final double tempMax;
  final int pressure;
  final int humidity;

  factory MainWeatherMetrics.fromJson(Map<String, dynamic> json) {
    return MainWeatherMetrics(
      temp: _toDouble(json['temp']) ?? 0,
      feelsLike: _toDouble(json['feels_like']) ?? 0,
      tempMin: _toDouble(json['temp_min']) ?? 0,
      tempMax: _toDouble(json['temp_max']) ?? 0,
      pressure: _toInt(json['pressure']) ?? 0,
      humidity: _toInt(json['humidity']) ?? 0,
    );
  }
}

class WeatherCondition {
  const WeatherCondition({
    required this.id,
    required this.main,
    required this.description,
    required this.icon,
  });

  final int id;
  final String main;
  final String description;
  final String icon;

  factory WeatherCondition.fromJson(Map<String, dynamic> json) {
    return WeatherCondition(
      id: _toInt(json['id']) ?? 0,
      main: json['main']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      icon: json['icon']?.toString() ?? '',
    );
  }
}

class WindInfo {
  const WindInfo({
    required this.speed,
    this.deg,
    this.gust,
  });

  final double speed;
  final int? deg;
  final double? gust;

  factory WindInfo.fromJson(Map<String, dynamic> json) {
    return WindInfo(
      speed: _toDouble(json['speed']) ?? 0,
      deg: _toInt(json['deg']),
      gust: _toDouble(json['gust']),
    );
  }
}

class ForecastData {
  const ForecastData({
    required this.items,
    this.cityName,
    this.country,
  });

  final List<ForecastItem> items;
  final String? cityName;
  final String? country;

  factory ForecastData.fromJson(Map<String, dynamic> json) {
    final rawList = json['list'];
    final rawCity = json['city'];

    return ForecastData(
      items: rawList is List
          ? rawList
              .whereType<Map<String, dynamic>>()
              .map(ForecastItem.fromJson)
              .toList(growable: false)
          : const [],
      cityName: rawCity is Map<String, dynamic>
          ? rawCity['name']?.toString()
          : null,
      country: rawCity is Map<String, dynamic>
          ? rawCity['country']?.toString()
          : null,
    );
  }
}

class ForecastItem {
  const ForecastItem({
    required this.dt,
    required this.dtTxt,
    required this.main,
    required this.weather,
    this.wind,
    this.pop,
  });

  final int dt;
  final String dtTxt;
  final MainWeatherMetrics main;
  final List<WeatherCondition> weather;
  final WindInfo? wind;
  final double? pop;

  WeatherCondition? get primaryCondition =>
      weather.isNotEmpty ? weather.first : null;

  factory ForecastItem.fromJson(Map<String, dynamic> json) {
    final rawWeather = json['weather'];
    final rawWind = json['wind'];

    return ForecastItem(
      dt: _toInt(json['dt']) ?? 0,
      dtTxt: json['dt_txt']?.toString() ?? '',
      main: MainWeatherMetrics.fromJson(
        _asMap(json['main'], fieldName: 'forecast.list[].main'),
      ),
      weather: rawWeather is List
          ? rawWeather
              .whereType<Map<String, dynamic>>()
              .map(WeatherCondition.fromJson)
              .toList(growable: false)
          : const [],
      wind: rawWind is Map<String, dynamic> ? WindInfo.fromJson(rawWind) : null,
      pop: _toDouble(json['pop']),
    );
  }
}

class AirQualityData {
  const AirQualityData({
    required this.readings,
  });

  final List<AirQualityReading> readings;

  AirQualityReading? get current =>
      readings.isNotEmpty ? readings.first : null;

  factory AirQualityData.fromJson(Map<String, dynamic> json) {
    final rawList = json['list'];

    return AirQualityData(
      readings: rawList is List
          ? rawList
              .whereType<Map<String, dynamic>>()
              .map(AirQualityReading.fromJson)
              .toList(growable: false)
          : const [],
    );
  }
}

class AirQualityReading {
  const AirQualityReading({
    required this.dt,
    required this.aqi,
    required this.components,
  });

  final int dt;
  final int aqi;
  final AirQualityComponents components;

  factory AirQualityReading.fromJson(Map<String, dynamic> json) {
    final rawMain = json['main'];
    final rawComponents = json['components'];

    return AirQualityReading(
      dt: _toInt(json['dt']) ?? 0,
      aqi: rawMain is Map<String, dynamic> ? (_toInt(rawMain['aqi']) ?? 0) : 0,
      components: rawComponents is Map<String, dynamic>
          ? AirQualityComponents.fromJson(rawComponents)
          : const AirQualityComponents(),
    );
  }
}

class AirQualityComponents {
  const AirQualityComponents({
    this.co,
    this.no,
    this.no2,
    this.o3,
    this.so2,
    this.pm25,
    this.pm10,
    this.nh3,
  });

  final double? co;
  final double? no;
  final double? no2;
  final double? o3;
  final double? so2;
  final double? pm25;
  final double? pm10;
  final double? nh3;

  factory AirQualityComponents.fromJson(Map<String, dynamic> json) {
    return AirQualityComponents(
      co: _toDouble(json['co']),
      no: _toDouble(json['no']),
      no2: _toDouble(json['no2']),
      o3: _toDouble(json['o3']),
      so2: _toDouble(json['so2']),
      pm25: _toDouble(json['pm2_5']),
      pm10: _toDouble(json['pm10']),
      nh3: _toDouble(json['nh3']),
    );
  }
}

Map<String, dynamic> _asMap(dynamic value, {required String fieldName}) {
  if (value is Map<String, dynamic>) {
    return value;
  }
  throw FormatException('Expected object for "$fieldName".');
}

double? _toDouble(dynamic value) {
  if (value is num) {
    return value.toDouble();
  }
  if (value is String) {
    return double.tryParse(value);
  }
  return null;
}

int? _toInt(dynamic value) {
  if (value is int) {
    return value;
  }
  if (value is num) {
    return value.toInt();
  }
  if (value is String) {
    return int.tryParse(value);
  }
  return null;
}
