import 'package:material_ui/material_ui.dart';

import '../core/constants/app_constants.dart';
import '../core/theme/app_theme.dart';
import '../features/home/home_page.dart';
import '../services/weather_api_service.dart';

/// Root widget configuring CLOU themes and initial entry route.
class ClouApp extends StatelessWidget {
  const ClouApp({
    super.key,
    this.themeMode = ThemeMode.system,
    this.apiService,
  });

  final ThemeMode themeMode;
  final WeatherApiService? apiService;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: AppConstants.appName,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      darkTheme: AppTheme.dark,
      themeMode: themeMode,
      home: HomePage(apiService: apiService),
    );
  }
}
