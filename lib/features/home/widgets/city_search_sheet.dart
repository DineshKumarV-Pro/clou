import 'package:material_ui/material_ui.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/utils/app_formatters.dart';

/// Bottom sheet for searching or selecting a city.
class CitySearchSheet extends StatefulWidget {
  const CitySearchSheet({
    super.key,
    required this.currentCity,
  });

  final String currentCity;

  static const List<String> _suggestedCities = [
    'Chennai',
    'Bengaluru',
    'Mumbai',
    'New Delhi',
    'London',
    'Tokyo',
  ];

  @override
  State<CitySearchSheet> createState() => _CitySearchSheetState();
}

class _CitySearchSheetState extends State<CitySearchSheet> {
  late final TextEditingController _controller;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController(text: widget.currentCity);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _submit([String? override]) {
    final normalized = AppFormatters.normalizeQuery(override ?? _controller.text);
    if (normalized == null) return;
    Navigator.of(context).pop(normalized);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final bottomInset = MediaQuery.viewInsetsOf(context).bottom;

    return Padding(
      padding: EdgeInsets.fromLTRB(
        AppConstants.spacingMd,
        AppConstants.spacingMd,
        AppConstants.spacingMd,
        AppConstants.spacingLg + bottomInset,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Select City',
            style: theme.textTheme.titleLarge,
          ),
          const SizedBox(height: AppConstants.spacingMd),
          TextField(
            controller: _controller,
            textInputAction: TextInputAction.search,
            onSubmitted: (_) => _submit(),
            decoration: InputDecoration(
              hintText: 'Enter city name (e.g. Chennai)',
              prefixIcon: const Icon(Icons.search_rounded),
              suffixIcon: IconButton(
                onPressed: () => _submit(),
                icon: const Icon(Icons.arrow_forward_rounded),
              ),
              filled: true,
              fillColor: theme.scaffoldBackgroundColor,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(16),
                borderSide: BorderSide.none,
              ),
            ),
          ),
          const SizedBox(height: AppConstants.spacingMd),
          Text(
            'Quick select',
            style: theme.textTheme.labelMedium,
          ),
          const SizedBox(height: AppConstants.spacingSm),
          Wrap(
            spacing: AppConstants.spacingSm,
            runSpacing: AppConstants.spacingSm,
            children: CitySearchSheet._suggestedCities.map((city) {
              final isSelected =
                  city.toLowerCase() == widget.currentCity.toLowerCase();
              return ChoiceChip(
                label: Text(city),
                selected: isSelected,
                selectedColor: AppColors.skyBlue.withValues(alpha: 0.18),
                onSelected: (_) => _submit(city),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}
