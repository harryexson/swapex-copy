import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/widgets/shared_widgets.dart';

class SaleNegotiationsScreen extends ConsumerStatefulWidget {
  const SaleNegotiationsScreen({super.key});

  @override
  ConsumerState<SaleNegotiationsScreen> createState() => _SaleNegotiationsScreenState();
}

class _SaleNegotiationsScreenState extends ConsumerState<SaleNegotiationsScreen> {
  final List<Map<String, dynamic>> _negotiations = [
    {
      'id': 'neg_101',
      'vehicle': '2023 Porsche 911 Carrera S',
      'askingPrice': 128000,
      'offeredPrice': 122500,
      'buyerEmail': 'alex.trader@gmail.com',
      'status': 'counter_offered',
      'lastMessage': 'Can we meet at \$124,000 with pre-purchase inspection included?',
      'date': '2 hours ago',
    },
    {
      'id': 'neg_102',
      'vehicle': '2022 Tesla Model S Plaid',
      'askingPrice': 74000,
      'offeredPrice': 72000,
      'buyerEmail': 'sarah.m@gmail.com',
      'status': 'pending_buyer',
      'lastMessage': 'Offer accepted. Waiting for buyer escrow wire verification.',
      'date': 'Yesterday',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Sale Negotiations & Offers'),
      ),
      body: SingleChildScrollView(
        padding: Responsive.pagePadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1000),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Price Negotiations & Counter-Offers', style: AppTextStyles.headlineMedium),
                const SizedBox(height: 4),
                Text('Manage active price negotiations and escrow contracts for marketplace sales.', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                const SizedBox(height: 28),

                if (_negotiations.isEmpty)
                  const EmptyState(
                    icon: Icons.handshake_outlined,
                    title: 'No Active Negotiations',
                    subtitle: 'Cash counter-offers from prospective buyers will appear here.',
                  )
                else
                  ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: _negotiations.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 16),
                    itemBuilder: (context, index) {
                      final item = _negotiations[index];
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
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(item['vehicle'], style: AppTextStyles.titleMedium),
                                    Text('Buyer: ${item['buyerEmail']}', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
                                  ],
                                ),
                                StatusBadge.fromStatus(item['status']),
                              ],
                            ),
                            const SizedBox(height: 16),
                            const Divider(height: 1),
                            const SizedBox(height: 16),

                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text('Asking Price', style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary)),
                                    Text('\$${item['askingPrice']}', style: AppTextStyles.titleSmall),
                                  ],
                                ),
                                const Icon(Icons.arrow_forward_rounded, color: AppColors.textTertiary),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text('Current Offer', style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary)),
                                    Text('\$${item['offeredPrice']}', style: AppTextStyles.titleSmall.copyWith(color: AppColors.accentDark)),
                                  ],
                                ),
                              ],
                            ),
                            const SizedBox(height: 16),
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: AppColors.surfaceVariant,
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                '"${item['lastMessage']}"',
                                style: AppTextStyles.bodySmall.copyWith(fontStyle: FontStyle.italic),
                              ),
                            ),
                            const SizedBox(height: 20),

                            Row(
                              children: [
                                Expanded(
                                  child: ElevatedButton(
                                    onPressed: () {
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        const SnackBar(content: Text('Offer accepted! Generated digital Bill of Sale contract.')),
                                      );
                                    },
                                    style: ElevatedButton.styleFrom(backgroundColor: AppColors.success),
                                    child: const Text('Accept Offer'),
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: OutlinedButton(
                                    onPressed: () {},
                                    child: const Text('Counter Offer'),
                                  ),
                                ),
                              ],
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
      ),
    );
  }
}
