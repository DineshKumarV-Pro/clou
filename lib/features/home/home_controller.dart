import 'package:material_ui/material_ui.dart';

import '../../models/weather_dashboard.dart';
import '../../services/weather_api_service.dart';

/// Separates weather fetching and state transitions from [HomePage].
class HomeWeatherController extends ChangeNotifier {
  HomeWeatherController({
    WeatherApiService? apiService,
    String initialCity = 'Chennai',
  })  : _apiService = apiService ?? WeatherApiService(),
        _ownsService = apiService == null,
        _city = initialCity;

  final WeatherApiService _apiService;
  final bool _ownsService;

  String _city;
  WeatherDashboard? _dashboard;
  bool _isLoading = false;
  bool _isRefreshing = false;
  String? _errorMessage;

  String get city => _city;
  WeatherDashboard? get dashboard => _dashboard;
  bool get isLoading => _isLoading;
  bool get isRefreshing => _isRefreshing;
  String? get errorMessage => _errorMessage;

  Future<void> loadInitial() => loadCity(_city);

  Future<void> refresh() async {
    if (_isLoading || _isRefreshing) return;
    await _fetch(city: _city, isRefresh: _dashboard != null);
  }

  Future<void> loadCity(String newCity) async {
    final trimmed = newCity.trim();
    if (trimmed.isEmpty) return;
    _city = trimmed;
    await _fetch(city: trimmed, isRefresh: false);
  }

  Future<void> _fetch({
    required String city,
    required bool isRefresh,
  }) async {
    if (isRefresh) {
      _isRefreshing = true;
    } else {
      _isLoading = true;
    }
    _errorMessage = null;
    notifyListeners();

    try {
      final result = await _apiService.getWeatherDashboard(city);
      _dashboard = result;
      _errorMessage = null;
    } on WeatherApiException catch (e) {
      _errorMessage = e.message;
    } catch (_) {
      _errorMessage = 'An unexpected error occurred while loading weather data.';
    } finally {
      _isLoading = false;
      _isRefreshing = false;
      notifyListeners();
    }
  }

  @override
  void dispose() {
    if (_ownsService) {
      _apiService.dispose();
    }
    super.dispose();
  }
}
