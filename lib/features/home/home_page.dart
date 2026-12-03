import 'package:flutter_animate/flutter_animate.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/constants/app_constants.dart';
import '../../models/weather_dashboard.dart';
import '../../services/weather_api_service.dart';
import '../../shared/widgets/clou_skeleton.dart';
import '../../shared/widgets/clou_status_banner.dart';
import 'home_controller.dart';
import 'widgets/air_quality_section.dart';
import 'widgets/city_search_sheet.dart';
import 'widgets/current_weather_hero.dart';
import 'widgets/five_day_forecast_section.dart';
import 'widgets/forecast_timeline_section.dart';
import 'widgets/home_header.dart';
import 'widgets/weather_insights_section.dart';
import 'widgets/weather_metrics_grid.dart';

/// Production CLOU Home weather dashboard screen.
class HomePage extends StatefulWidget {
  const HomePage({
    super.key,
    this.apiService,
  });

  final WeatherApiService? apiService;

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  late final HomeWeatherController _controller;

  @override
  void initState() {
    super.initState();
    _controller = HomeWeatherController(apiService: widget.apiService);
    _controller.loadInitial();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _openCitySearch() async {
    final selected = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (_) => CitySearchSheet(currentCity: _controller.city),
    );
    if (selected != null && mounted) {
      await _controller.loadCity(selected);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: ListenableBuilder(
          listenable: _controller,
          builder: (context, _) {
            final dashboard = _controller.dashboard;
            final cityName = dashboard?.location.name ?? _controller.city;
            final countryCode = dashboard?.location.country ?? '';

            return Column(
              children: [
                HomeHeader(
                  cityName: cityName,
                  countryCode: countryCode,
                  isRefreshing:
                      _controller.isLoading || _controller.isRefreshing,
                  onSearchTap: _openCitySearch,
                  onRefreshTap: _controller.refresh,
                ),
                if (_controller.isRefreshing)
                  const LinearProgressIndicator(minHeight: 2),
                Expanded(
                  child: _buildBody(context, dashboard),
                ),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _buildBody(BuildContext context, WeatherDashboard? dashboard) {
    if (_controller.isLoading && dashboard == null) {
      return const WeatherDashboardSkeleton();
    }

    if (_controller.errorMessage != null && dashboard == null) {
      return ClouErrorView(
        message: _controller.errorMessage!,
        onRetry: _controller.refresh,
      );
    }

    if (dashboard == null) {
      return ClouErrorView(
        message: 'No weather data available.',
        onRetry: _controller.refresh,
      );
    }

    final disableAnimations = MediaQuery.disableAnimationsOf(context);
    final sections = <Widget>[
      if (_controller.errorMessage != null)
        ClouWarningBanner(warnings: [_controller.errorMessage!]),
      if (dashboard.hasWarnings)
        ClouWarningBanner(warnings: dashboard.warnings),
      CurrentWeatherHero(dashboard: dashboard),
      ForecastTimelineSection(
        forecast: dashboard.forecast,
        timezoneOffsetSeconds: dashboard.current.timezoneOffsetSeconds,
      ),
      WeatherMetricsGrid(current: dashboard.current),
      AirQualitySection(airQuality: dashboard.airQuality),
      FiveDayForecastSection(
        forecast: dashboard.forecast,
        timezoneOffsetSeconds: dashboard.current.timezoneOffsetSeconds,
      ),
      WeatherInsightsSection(dashboard: dashboard),
    ];

    return RefreshIndicator(
      onRefresh: _controller.refresh,
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 720),
          child: ListView.separated(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.fromLTRB(
              AppConstants.spacingMd,
              AppConstants.spacingSm,
              AppConstants.spacingMd,
              AppConstants.spacingXl,
            ),
            itemCount: sections.length,
            separatorBuilder: (_, _) =>
                const SizedBox(height: AppConstants.spacingLg),
            itemBuilder: (context, index) {
              final section = sections[index];
              if (disableAnimations) {
                return section;
              }
              return section
                  .animate()
                  .fadeIn(
                    duration: 320.ms,
                    delay: (index * 45).ms,
                    curve: Curves.easeOut,
                  )
                  .slideY(
                    begin: 0.04,
                    end: 0,
                    duration: 320.ms,
                    delay: (index * 45).ms,
                    curve: Curves.easeOutCubic,
                  );
            },
          ),
        ),
      ),
    );
  }
}
