import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/providers/app_providers.dart';
import '../../core/widgets/shared_widgets.dart';

class AgreementsScreen extends ConsumerWidget {
  const AgreementsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final agreementsAsync = ref.watch(agreementsProvider);

    return Scaffold(
      body: agreementsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
        data: (agreements) {
          if (agreements.isEmpty) {
            return const EmptyState(
              icon: Icons.handshake_outlined,
              title: 'No Agreements Found',
              subtitle: 'Once an offer is accepted, legally binding swap and sales agreements will appear here.',
            );
          }

          return SingleChildScrollView(
            padding: Responsive.pagePadding(context),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1000),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Legal Agreements', style: AppTextStyles.headlineLarge.copyWith(color: AppColors.textPrimary)),
                    const SizedBox(height: 4),
                    Text('Digital swap contracts and signed bills of sale', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                    const SizedBox(height: 28),

                    ListView.separated(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: agreements.length,
                      separatorBuilder: (_, _) => const SizedBox(height: 16),
                      itemBuilder: (context, index) {
                        final agreement = agreements[index];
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
                          child: Row(
                            children: [
                              Container(
                                width: 48,
                                height: 48,
                                decoration: BoxDecoration(
                                  color: AppColors.infoLight,
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: const Icon(Icons.description_outlined, color: AppColors.info),
                              ),
                              const SizedBox(width: 16),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      '${agreement.type.toUpperCase()} AGREEMENT #${agreement.id.substring(0, 6).toUpperCase()}',
                                      style: AppTextStyles.titleSmall,
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      'Parties: ${agreement.party1Email} ⇄ ${agreement.party2Email}',
                                      style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary),
                                    ),
                                  ],
                                ),
                              ),
                              StatusBadge.fromStatus(agreement.status),
                              const SizedBox(width: 12),
                              OutlinedButton(
                                onPressed: () {},
                                child: const Text('View Document'),
                              ),
                            ],
                          ),
                        ).animate().fadeIn(duration: 300.ms, delay: (index * 60).ms);
                      },
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
