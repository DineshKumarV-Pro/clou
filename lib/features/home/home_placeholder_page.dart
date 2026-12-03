import 'package:material_ui/material_ui.dart';

import '../../core/constants/app_constants.dart';

/// Minimal foundation placeholder screen until weather features are built.
class HomePlaceholderPage extends StatelessWidget {
  const HomePlaceholderPage({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      body: SafeArea(
        child: Center(
          child: Padding(
            padding: const EdgeInsets.all(AppConstants.spacingLg),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  AppConstants.appName,
                  style: theme.textTheme.displayLarge,
                ),
                const SizedBox(height: AppConstants.spacingSm),
                Text(
                  AppConstants.appTagline,
                  style: theme.textTheme.bodyMedium,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
