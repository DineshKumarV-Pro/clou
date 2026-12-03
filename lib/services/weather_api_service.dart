import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

import '../core/config/app_config.dart';
import '../core/utils/app_formatters.dart';
import '../models/gateway_health.dart';
import '../models/weather_comparison.dart';
import '../models/weather_dashboard.dart';

/// Exception thrown when a CLOU Weather Gateway request fails.
class WeatherApiException implements Exception {
  const WeatherApiException(
    this.message, {
    this.statusCode,
    this.cause,
  });

  final String message;
  final int? statusCode;
  final Object? cause;

  @override
  String toString() {
    if (statusCode != null) {
      return 'WeatherApiException($statusCode): $message';
    }
    return 'WeatherApiException: $message';
  }
}

/// Client for communicating with the Node.js CLOU Weather Gateway.
class WeatherApiService {
  WeatherApiService({
    http.Client? client,
    String? baseUrl,
    Duration? timeout,
  })  : _client = client ?? http.Client(),
        _ownsClient = client == null,
        _baseUrl = _normalizeBaseUrl(baseUrl ?? AppConfig.apiBaseUrl),
        _timeout = timeout ?? AppConfig.requestTimeout;

  final http.Client _client;
  final bool _ownsClient;
  final String _baseUrl;
  final Duration _timeout;

  /// Checks gateway availability via `GET /api/health`.
  Future<GatewayHealth> checkHealth() async {
    final json = await _getJson('/api/health');
    return GatewayHealth.fromJson(json);
  }

  /// Fetches the primary weather dashboard via `GET /api/weather?city=<city>`.
  Future<WeatherDashboard> getWeatherDashboard(String city) async {
    final normalizedCity = AppFormatters.normalizeQuery(city);
    if (normalizedCity == null) {
      throw const WeatherApiException('Please provide a city name.');
    }

    final json = await _getJson(
      '/api/weather',
      queryParameters: {'city': normalizedCity},
    );
    final data = _extractDataEnvelope(json);
    return WeatherDashboard.fromJson(data);
  }

  /// Fetches provider comparison data via `GET /api/weather/compare?city=<city>`.
  Future<WeatherComparison> compareWeatherProviders(String city) async {
    final normalizedCity = AppFormatters.normalizeQuery(city);
    if (normalizedCity == null) {
      throw const WeatherApiException('Please provide a city name.');
    }

    final json = await _getJson(
      '/api/weather/compare',
      queryParameters: {'city': normalizedCity},
    );
    final data = _extractDataEnvelope(json);
    return WeatherComparison.fromJson(data);
  }

  Future<Map<String, dynamic>> _getJson(
    String path, {
    Map<String, String>? queryParameters,
  }) async {
    final uri = Uri.parse('$_baseUrl$path').replace(
      queryParameters: queryParameters,
    );

    final http.Response response;
    try {
      response = await _client
          .get(
            uri,
            headers: const {'Accept': 'application/json'},
          )
          .timeout(_timeout);
    } on TimeoutException catch (e) {
      throw WeatherApiException(
        'Request to CLOU gateway timed out after ${_timeout.inSeconds}s.',
        cause: e,
      );
    } on SocketException catch (e) {
      throw WeatherApiException(
        'Unable to reach CLOU gateway at $_baseUrl.',
        cause: e,
      );
    } on http.ClientException catch (e) {
      throw WeatherApiException(
        'Network error while communicating with CLOU gateway: ${e.message}',
        cause: e,
      );
    }

    final Map<String, dynamic> decoded;
    try {
      final raw = jsonDecode(response.body);
      if (raw is! Map<String, dynamic>) {
        throw const FormatException('Expected a JSON object response.');
      }
      decoded = raw;
    } on FormatException catch (e) {
      throw WeatherApiException(
        'Received an invalid response from CLOU gateway.',
        statusCode: response.statusCode,
        cause: e,
      );
    }

    final isSuccessStatus =
        response.statusCode >= 200 && response.statusCode < 300;
    final hasSuccessFlag = decoded['success'] != false;

    if (!isSuccessStatus || !hasSuccessFlag) {
      final backendMessage = decoded['message']?.toString().trim();
      throw WeatherApiException(
        (backendMessage != null && backendMessage.isNotEmpty)
            ? backendMessage
            : 'CLOU gateway request failed with status ${response.statusCode}.',
        statusCode: response.statusCode,
      );
    }

    return decoded;
  }

  Map<String, dynamic> _extractDataEnvelope(Map<String, dynamic> json) {
    final data = json['data'];
    if (data is Map<String, dynamic>) {
      return data;
    }
    throw const WeatherApiException(
      'CLOU gateway response is missing the "data" payload.',
    );
  }

  static String _normalizeBaseUrl(String baseUrl) {
    return baseUrl.endsWith('/')
        ? baseUrl.substring(0, baseUrl.length - 1)
        : baseUrl;
  }

  /// Releases the underlying HTTP client if it was created by this service.
  void dispose() {
    if (_ownsClient) {
      _client.close();
    }
  }
}
