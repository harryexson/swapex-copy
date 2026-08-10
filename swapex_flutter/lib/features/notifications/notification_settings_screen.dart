import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/widgets/shared_widgets.dart';

class NotificationSettingsScreen extends ConsumerStatefulWidget {
  const NotificationSettingsScreen({super.key});

  @override
  ConsumerState<NotificationSettingsScreen> createState() => _NotificationSettingsScreenState();
}

class _NotificationSettingsScreenState extends ConsumerState<NotificationSettingsScreen> {
  bool _newOffers = true;
  bool _messages = true;
  bool _priceDrops = true;
  bool _savedSearchAlerts = true;
  bool _agreementUpdates = true;
  bool _marketing = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notification Preferences'),
      ),
      body: SingleChildScrollView(
        padding: Responsive.pagePadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 800),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Notification Channels', style: AppTextStyles.headlineMedium),
                const SizedBox(height: 4),
                Text('Control how and when SWAPEX reaches you regarding your trades.', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                const SizedBox(height: 28),

                ElevatedCard(
                  padding: const EdgeInsets.all(24),
                  child: Column(
                    children: [
                      _NotificationToggle(
                        title: 'New Swap & Cash Offers',
                        description: 'Receive instant alerts when someone submits an offer on your listings',
                        value: _newOffers,
                        onChanged: (v) => setState(() => _newOffers = v),
                      ),
                      const Divider(height: 24),
                      _NotificationToggle(
                        title: 'Direct Chat Messages',
                        description: 'Get notified of new incoming messages from potential swap partners',
                        value: _messages,
                        onChanged: (v) => setState(() => _messages = v),
                      ),
                      const Divider(height: 24),
                      _NotificationToggle(
                        title: 'Saved Search & Wishlist Matches',
                        description: 'Get alerted when vehicles matching your preferences become available',
                        value: _savedSearchAlerts,
                        onChanged: (v) => setState(() => _savedSearchAlerts = v),
                      ),
                      const Divider(height: 24),
                      _NotificationToggle(
                        title: 'Price Drops & Market Valuations',
                        description: 'Updates when tracked vehicles decrease in price',
                        value: _priceDrops,
                        onChanged: (v) => setState(() => _priceDrops = v),
                      ),
                      const Divider(height: 24),
                      _NotificationToggle(
                        title: 'Legal Agreement & Escrow Signatures',
                        description: 'Important legal milestones and counter-signature requests',
                        value: _agreementUpdates,
                        onChanged: (v) => setState(() => _agreementUpdates = v),
                      ),
                      const Divider(height: 24),
                      _NotificationToggle(
                        title: 'Community Announcements & Deals',
                        description: 'Occasional updates about platform promotions and features',
                        value: _marketing,
                        onChanged: (v) => setState(() => _marketing = v),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 24),

                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Preferences saved successfully!')),
                      );
                    },
                    style: ElevatedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 16)),
                    child: const Text('Save Preferences'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _NotificationToggle extends StatelessWidget {
  final String title;
  final String description;
  final bool value;
  final ValueChanged<bool> onChanged;

  const _NotificationToggle({
    required this.title,
    required this.description,
    required this.value,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: AppTextStyles.titleSmall),
              const SizedBox(height: 4),
              Text(description, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary)),
            ],
          ),
        ),
        const SizedBox(width: 16),
        Switch(value: value, onChanged: onChanged),
      ],
    );
  }
}
