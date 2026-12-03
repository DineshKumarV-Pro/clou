import 'package:flutter_animate/flutter_animate.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import 'clou_card.dart';

/// Reusable shimmer/pulse placeholder block for loading states.
class ClouSkeletonBox extends StatelessWidget {
  const ClouSkeletonBox({
    super.key,
    this.width,
    required this.height,
    this.borderRadius = 12,
  });

  final double? width;
  final double height;
  final double borderRadius;

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final disableAnimations = MediaQuery.disableAnimationsOf(context);
    final baseColor = isDark
        ? AppColors.darkSurfaceElevated
        : AppColors.lightBorder.withValues(alpha: 0.7);
    final highlightColor = isDark
        ? AppColors.darkBorder
        : AppColors.surface.withValues(alpha: 0.9);

    final box = Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: baseColor,
        borderRadius: BorderRadius.circular(borderRadius),
      ),
    );

    if (disableAnimations) {
      return box;
    }

    return box
        .animate(onPlay: (controller) => controller.repeat())
        .shimmer(
          duration: 1300.ms,
          color: highlightColor,
        );
  }
}

/// Full-screen loading skeleton mirroring the CLOU Home dashboard layout.
class WeatherDashboardSkeleton extends StatelessWidget {
  const WeatherDashboardSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(
        AppConstants.spacingMd,
        AppConstants.spacingSm,
        AppConstants.spacingMd,
        AppConstants.spacingXl,
      ),
      children: [
        // Hero skeleton
        const ClouCard(
          padding: EdgeInsets.all(AppConstants.spacingLg),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ClouSkeletonBox(width: 140, height: 18),
              SizedBox(height: AppConstants.spacingMd),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  ClouSkeletonBox(width: 120, height: 56, borderRadius: 16),
                  ClouSkeletonBox(width: 64, height: 64, borderRadius: 20),
                ],
              ),
              SizedBox(height: AppConstants.spacingMd),
              ClouSkeletonBox(width: 200, height: 16),
            ],
          ),
        ),
        const SizedBox(height: AppConstants.spacingLg),

        // Timeline skeleton
        const ClouSkeletonBox(width: 150, height: 20),
        const SizedBox(height: AppConstants.spacingMd),
        SizedBox(
          height: 118,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: 5,
            separatorBuilder: (_, _) =>
                const SizedBox(width: AppConstants.spacingSm),
            itemBuilder: (_, _) => const ClouSkeletonBox(
              width: 84,
              height: 118,
              borderRadius: 20,
            ),
          ),
        ),
        const SizedBox(height: AppConstants.spacingLg),

        // Metrics grid skeleton
        const ClouSkeletonBox(width: 140, height: 20),
        const SizedBox(height: AppConstants.spacingMd),
        GridView.count(
          crossAxisCount: 2,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: AppConstants.spacingSm,
          crossAxisSpacing: AppConstants.spacingSm,
          childAspectRatio: 1.55,
          children: List.generate(
            4,
            (_) => const ClouSkeletonBox(height: 100, borderRadius: 20),
          ),
        ),
      ],
    );
  }
}
