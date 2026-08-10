import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/widgets/shared_widgets.dart';

class AdminDisputesScreen extends ConsumerStatefulWidget {
  const AdminDisputesScreen({super.key});

  @override
  ConsumerState<AdminDisputesScreen> createState() => _AdminDisputesScreenState();
}

class _AdminDisputesScreenState extends ConsumerState<AdminDisputesScreen> {
  final List<Map<String, dynamic>> _disputes = [
    {
      'id': 'disp_801',
      'title': 'Undisclosed Scratches on Rear Bumper',
      'parties': 'buyer.alex@gmail.com ⇄ seller.dan@gmail.com',
      'vehicle': '2021 BMW M4 Coupe',
      'escrowAmount': 62000,
      'status': 'under_review',
      'reason': 'Buyer claims rear bumper had deep scratches not shown in the certified photo walk-through.',
    },
    {
      'id': 'disp_802',
      'title': 'Late Title Handover Delay',
      'parties': 'trader1@gmail.com ⇄ trader2@gmail.com',
      'vehicle': '2020 Audi RS5 Sportback',
      'escrowAmount': 0,
      'status': 'arbitration_ready',
      'reason': 'Swap completed but title release has been delayed past 7 business days agreement limit.',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Admin — Dispute Arbitration & Escrow'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.go('/admin'),
        ),
      ),
      body: SingleChildScrollView(
        padding: Responsive.pagePadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1100),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Dispute Arbitration & Resolution', style: AppTextStyles.headlineMedium),
                const SizedBox(height: 4),
                Text('Investigate claims, examine inspection reports, and release escrow funds.', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                const SizedBox(height: 24),

                ListView.separated(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: _disputes.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 16),
                  itemBuilder: (context, index) {
                    final item = _disputes[index];
                    return Container(
                      padding: const EdgeInsets.all(24),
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
                              Text(item['title'], style: AppTextStyles.titleMedium),
                              StatusBadge.fromStatus(item['status']),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text('Dispute #${item['id']} • Parties: ${item['parties']}', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
                          const SizedBox(height: 12),
                          const Divider(height: 1),
                          const SizedBox(height: 12),

                          Text('Claim Description:', style: AppTextStyles.labelMedium),
                          const SizedBox(height: 4),
                          Text(item['reason'], style: AppTextStyles.bodyMedium),
                          const SizedBox(height: 20),

                          Row(
                            children: [
                              ElevatedButton(
                                onPressed: () {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(content: Text('Dispute #${item['id']} resolved in favor of claimant.')),
                                  );
                                },
                                style: ElevatedButton.styleFrom(backgroundColor: AppColors.success),
                                child: const Text('Resolve Claim'),
                              ),
                              const SizedBox(width: 12),
                              OutlinedButton(
                                onPressed: () {},
                                child: const Text('Release Escrow'),
                              ),
                              const SizedBox(width: 12),
                              TextButton(
                                onPressed: () {},
                                child: const Text('View Evidence Files'),
                              ),
                            ],
                          ),
                        ],
                      ),
                    );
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
