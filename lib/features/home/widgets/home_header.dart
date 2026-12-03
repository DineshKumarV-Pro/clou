import 'package:material_ui/material_ui.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../shared/widgets/clou_icon_button.dart';

/// Section A: CLOU header with branding, active city, search, and refresh.
class HomeHeader extends StatelessWidget {
  const HomeHeader({
    super.key,
    required this.cityName,
    required this.countryCode,
    required this.isRefreshing,
    required this.onSearchTap,
    required this.onRefreshTap,
  });

  final String cityName;
  final String countryCode;
  final bool isRefreshing;
  final VoidCallback onSearchTap;
  final VoidCallback onRefreshTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final locationLabel = countryCode.isNotEmpty
        ? '$cityName, $countryCode'
        : cityName;

    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppConstants.spacingMd,
        AppConstants.spacingSm,
        AppConstants.spacingMd,
        AppConstants.spacingSm,
      ),
      child: Row(
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [
                  AppColors.atmosphereCyan,
                  AppColors.skyBlue,
                ],
              ),
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(
              Icons.wb_cloudy_rounded,
              color: AppColors.surface,
              size: 20,
            ),
          ),
          const SizedBox(width: AppConstants.spacingSm),
          Expanded(
            child: InkWell(
              onTap: onSearchTap,
              borderRadius: BorderRadius.circular(12),
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 6,
                  vertical: 4,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      AppConstants.appName,
                      style: theme.textTheme.labelMedium?.copyWith(
                        letterSpacing: 1.4,
                        fontWeight: FontWeight.w700,
                        color: theme.colorScheme.primary,
                      ),
                    ),
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Flexible(
                          child: Text(
                            locationLabel,
                            style: theme.textTheme.titleLarge,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        const SizedBox(width: 4),
                        Icon(
                          Icons.keyboard_arrow_down_rounded,
                          size: 16,
                          color: theme.textTheme.bodyMedium?.color,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
          ClouIconButton(
            icon: Icons.search_rounded,
            tooltip: 'Search city',
            onPressed: onSearchTap,
          ),
          const SizedBox(width: AppConstants.spacingSm),
          ClouIconButton(
            icon: Icons.refresh_rounded,
            tooltip: 'Refresh weather',
            onPressed: isRefreshing ? null : onRefreshTap,
          ),
        ],
      ),
    );
  }
}
