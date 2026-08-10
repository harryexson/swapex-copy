import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/widgets/shared_widgets.dart';

class SavedSearchesScreen extends ConsumerStatefulWidget {
  const SavedSearchesScreen({super.key});

  @override
  ConsumerState<SavedSearchesScreen> createState() => _SavedSearchesScreenState();
}

class _SavedSearchesScreenState extends ConsumerState<SavedSearchesScreen> {
  final List<Map<String, dynamic>> _savedSearches = [
    {
      'id': '1',
      'title': 'Porsche 911 / Cayman',
      'query': 'Porsche',
      'bodyType': 'Coupe',
      'maxPrice': 95000,
      'notifyOnNewMatch': true,
      'matchCount': 4,
    },
    {
      'id': '2',
      'title': 'Electric SUVs under \$60K',
      'query': 'Tesla / Rivian',
      'bodyType': 'SUV',
      'maxPrice': 60000,
      'notifyOnNewMatch': true,
      'matchCount': 8,
    },
    {
      'id': '3',
      'title': 'Manual Transmission Sedans',
      'query': 'BMW / Audi',
      'bodyType': 'Sedan',
      'maxPrice': 45000,
      'notifyOnNewMatch': false,
      'matchCount': 3,
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Saved Searches & Alerts'),
      ),
      body: SingleChildScrollView(
        padding: Responsive.pagePadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 900),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Saved Search Alerts', style: AppTextStyles.headlineMedium),
                        const SizedBox(height: 4),
                        Text('Get real-time notifications when matching vehicles are listed.', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                      ],
                    ),
                    ElevatedButton.icon(
                      onPressed: () => context.go('/browse'),
                      icon: const Icon(Icons.search),
                      label: const Text('New Search'),
                    ),
                  ],
                ),
                const SizedBox(height: 28),

                if (_savedSearches.isEmpty)
                  const EmptyState(
                    icon: Icons.bookmark_border_rounded,
                    title: 'No Saved Searches',
                    subtitle: 'Save criteria while browsing vehicles to get notified of new matches automatically.',
                  )
                else
                  ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: _savedSearches.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 16),
                    itemBuilder: (context, index) {
                      final item = _savedSearches[index];
                      return Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.04),
                              blurRadius: 16,
                              offset: const Offset(0, 4),
                            ),
                          ],
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.all(10),
                                      decoration: BoxDecoration(
                                        color: AppColors.accentSurface,
                                        borderRadius: BorderRadius.circular(10),
                                      ),
                                      child: const Icon(Icons.notifications_active_outlined, color: AppColors.accentDark, size: 20),
                                    ),
                                    const SizedBox(width: 14),
                                    Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(item['title'], style: AppTextStyles.titleSmall),
                                        Text(
                                          'Filter: ${item['bodyType']} • Max \$${item['maxPrice']}',
                                          style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: AppColors.successLight,
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Text(
                                    '${item['matchCount']} new matches',
                                    style: AppTextStyles.labelSmall.copyWith(color: AppColors.successDark, fontWeight: FontWeight.bold),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 16),
                            const Divider(height: 1),
                            const SizedBox(height: 12),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Row(
                                  children: [
                                    Switch(
                                      value: item['notifyOnNewMatch'],
                                      onChanged: (val) {
                                        setState(() {
                                          item['notifyOnNewMatch'] = val;
                                        });
                                      },
                                    ),
                                    const SizedBox(width: 8),
                                    Text('Push & Email Alert', style: AppTextStyles.bodySmall),
                                  ],
                                ),
                                Row(
                                  children: [
                                    TextButton(
                                      onPressed: () => context.go('/browse'),
                                      child: const Text('View Matches'),
                                    ),
                                    IconButton(
                                      icon: const Icon(Icons.delete_outline, color: AppColors.error, size: 20),
                                      onPressed: () {
                                        setState(() {
                                          _savedSearches.removeAt(index);
                                        });
                                      },
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ],
                        ),
                      ).animate().fadeIn(duration: 300.ms, delay: (index * 50).ms);
                    },
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
