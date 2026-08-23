import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';

class PricingScreen extends ConsumerStatefulWidget {
  const PricingScreen({super.key});

  @override
  ConsumerState<PricingScreen> createState() => _PricingScreenState();
}

class _PricingScreenState extends ConsumerState<PricingScreen> {
  bool _isAnnual = false;

  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Membership Plans'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.canPop() ? context.pop() : context.go('/'),
        ),
      ),
      body: SingleChildScrollView(
        padding: Responsive.pagePadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1200),
            child: Column(
              children: [
                Text(
                  'Choose the Perfect Plan for You',
                  style: (isDesktop ? AppTextStyles.displaySmall : AppTextStyles.headlineLarge)
                      .copyWith(color: AppColors.textPrimary),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 12),
                Text(
                  'Simple, transparent pricing. Cancel anytime.',
                  style: AppTextStyles.bodyLarge.copyWith(color: AppColors.textSecondary),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 24),

                // Annual Toggle
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text('Monthly', style: AppTextStyles.bodyMedium.copyWith(fontWeight: !_isAnnual ? FontWeight.bold : FontWeight.normal)),
                    const SizedBox(width: 12),
                    Switch(
                      value: _isAnnual,
                      onChanged: (val) => setState(() => _isAnnual = val),
                    ),
                    const SizedBox(width: 12),
                    Text('Annual (Save 20%)', style: AppTextStyles.bodyMedium.copyWith(fontWeight: _isAnnual ? FontWeight.bold : FontWeight.normal, color: AppColors.accentDark)),
                  ],
                ),
                const SizedBox(height: 40),

                // Pricing Cards
                isDesktop
                    ? Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(child: _PricingTierCard(
                            title: 'Vehicle Exchange',
                            price: _isAnnual ? '\$29' : '\$35',
                            period: '/month',
                            description: 'Everything you need to list and swap unlimited vehicles.',
                            features: const [
                              'Unlimited vehicle swap listings',
                              'AI Match suggestions',
                              'VinAudit report integration',
                              'Digital Swap Agreements & Legal templates',
                              'Direct secure messaging with owners',
                            ],
                            isPopular: false,
                            onSubscribe: () {},
                          )),
                          const SizedBox(width: 24),
                          Expanded(child: _PricingTierCard(
                            title: 'Complete Bundle',
                            price: _isAnnual ? '\$59' : '\$69',
                            period: '/month',
                            description: 'Full access to both Vehicle Exchange and Premium Marketplace.',
                            features: const [
                              'All Vehicle Exchange features',
                              'Unlimited marketplace listings for cash sales',
                              'Featured placement in search',
                              'Legal Bill of Sale contracts',
                              'Priority verified buyer matching',
                              '24/7 Priority support',
                            ],
                            isPopular: true,
                            onSubscribe: () {},
                          )),
                          const SizedBox(width: 24),
                          Expanded(child: _PricingTierCard(
                            title: 'Marketplace Only',
                            price: _isAnnual ? '\$39' : '\$45',
                            period: '/month',
                            description: 'Ideal for sellers looking to sell premium vehicles for cash.',
                            features: const [
                              'Unlimited sales listings',
                              'Lead capture & instant offers',
                              'Digital Sales contracts',
                              'Automated payment tracking',
                            ],
                            isPopular: false,
                            onSubscribe: () {},
                          )),
                        ],
                      )
                    : Column(
                        children: [
                          _PricingTierCard(
                            title: 'Complete Bundle',
                            price: _isAnnual ? '\$59' : '\$69',
                            period: '/month',
                            description: 'Full access to both Vehicle Exchange and Premium Marketplace.',
                            features: const [
                              'All Vehicle Exchange features',
                              'Unlimited marketplace listings for cash sales',
                              'Featured placement in search',
                              'Legal Bill of Sale contracts',
                              'Priority verified buyer matching',
                            ],
                            isPopular: true,
                            onSubscribe: () {},
                          ),
                          const SizedBox(height: 20),
                          _PricingTierCard(
                            title: 'Vehicle Exchange',
                            price: _isAnnual ? '\$29' : '\$35',
                            period: '/month',
                            description: 'Everything you need to list and swap unlimited vehicles.',
                            features: const [
                              'Unlimited vehicle swap listings',
                              'AI Match suggestions',
                              'VinAudit report integration',
                              'Digital Swap Agreements',
                            ],
                            isPopular: false,
                            onSubscribe: () {},
                          ),
                          const SizedBox(height: 20),
                          _PricingTierCard(
                            title: 'Marketplace Only',
                            price: _isAnnual ? '\$39' : '\$45',
                            period: '/month',
                            description: 'Ideal for sellers looking to sell premium vehicles for cash.',
                            features: const [
                              'Unlimited sales listings',
                              'Lead capture & instant offers',
                              'Digital Sales contracts',
                            ],
                            isPopular: false,
                            onSubscribe: () {},
                          ),
                        ],
                      ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _PricingTierCard extends StatelessWidget {
  final String title;
  final String price;
  final String period;
  final String description;
  final List<String> features;
  final bool isPopular;
  final VoidCallback onSubscribe;

  const _PricingTierCard({
    required this.title,
    required this.price,
    required this.period,
    required this.description,
    required this.features,
    required this.isPopular,
    required this.onSubscribe,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(32),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(20),
        border: isPopular
            ? Border.all(color: AppColors.accent, width: 2)
            : Border.all(color: AppColors.cardBorder),
        boxShadow: [
          BoxShadow(
            color: isPopular ? AppColors.accent.withValues(alpha: 0.12) : Colors.black.withValues(alpha: 0.04),
            blurRadius: 24,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (isPopular) ...[
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
              decoration: BoxDecoration(
                color: AppColors.accentSurface,
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                'MOST POPULAR',
                style: AppTextStyles.labelSmall.copyWith(
                  color: AppColors.accentDark,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            const SizedBox(height: 12),
          ],
          Text(title, style: AppTextStyles.headlineSmall),
          const SizedBox(height: 8),
          Text(description, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary)),
          const SizedBox(height: 24),
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Text(price, style: AppTextStyles.stat.copyWith(color: AppColors.textPrimary)),
              Text(period, style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textTertiary)),
            ],
          ),
          const SizedBox(height: 28),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: onSubscribe,
              style: ElevatedButton.styleFrom(
                backgroundColor: isPopular ? AppColors.accent : AppColors.primary,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Get Started'),
            ),
          ),
          const SizedBox(height: 28),
          const Divider(),
          const SizedBox(height: 20),
          ...features.map((feature) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Row(
                  children: [
                    const Icon(Icons.check_circle_rounded, size: 18, color: AppColors.success),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(feature, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary)),
                    ),
                  ],
                ),
              )),
        ],
      ),
    ).animate().fadeIn(duration: 400.ms).slideY(begin: 0.05);
  }
}
