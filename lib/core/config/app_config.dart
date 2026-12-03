/// Centralized runtime configuration for the CLOU application.
abstract final class AppConfig {
  /// Base URL for the CLOU Weather Gateway backend.
  ///
  /// Defaults to the Android emulator loopback address (`10.0.2.2:5000`)
  /// and can be overridden at build/run time via `--dart-define=API_BASE_URL=...`.
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:5000',
  );

  /// Default HTTP request timeout for gateway calls.
  static const Duration requestTimeout = Duration(seconds: 15);
}
