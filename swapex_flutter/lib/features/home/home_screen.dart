import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:go_router/go_router.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _activeSearchTab = 0; // 0: Car Swap, 1: Marketplace, 2: Airport / Delivery

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: CustomScrollView(
        slivers: [
          _SliverNavBar(),
          SliverToBoxAdapter(
            child: _GaribookHeroSection(
              activeTab: _activeSearchTab,
              onTabChanged: (i) => setState(() => _activeSearchTab = i),
            ),
          ),
          SliverToBoxAdapter(child: _BrandCategoryBar()),
          SliverToBoxAdapter(child: _StatsSection()),
          SliverToBoxAdapter(child: _DualPlatformSection()),
          SliverToBoxAdapter(child: _FeaturesSection()),
          SliverToBoxAdapter(child: _HowItWorksSection()),
          SliverToBoxAdapter(child: _WhySwapSection()),
          SliverToBoxAdapter(child: _CTASection()),
          SliverToBoxAdapter(child: _FooterSection()),
        ],
      ),
    );
  }
}

// ─── Header Navigation Bar (Garibook & Auto Ultimate Hybrid) ──
class _SliverNavBar extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);

    return SliverAppBar(
      pinned: true,
      backgroundColor: AppColors.surface,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      scrolledUnderElevation: 1,
      toolbarHeight: 76,
      title: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: AppColors.primary,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Center(
              child: Icon(Icons.swap_calls_rounded, color: AppColors.accent, size: 24),
            ),
          ),
          const SizedBox(width: 12),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'SWAPEX',
                style: AppTextStyles.titleMedium.copyWith(
                  fontWeight: FontWeight.w900,
                  letterSpacing: -0.5,
                ),
              ),
              Text(
                'AUTO ULTIMATE EXCHANGE',
                style: AppTextStyles.labelSmall.copyWith(
                  fontSize: 9,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1.2,
                  color: AppColors.textTertiary,
                ),
              ),
            ],
          ),
        ],
      ),
      actions: [
        if (isDesktop) ...[
          _NavLink(label: 'About Us', onTap: () {}),
          _NavLink(label: 'Exchange Cars', onTap: () => context.go('/browse')),
          _NavLink(label: 'Marketplace', onTap: () => context.go('/marketplace')),
          _NavLink(label: 'Financing', onTap: () => context.go('/financing')),
          _NavLink(label: 'Compare', onTap: () => context.go('/compare')),
          _NavLink(label: 'Pricing', onTap: () => context.go('/pricing')),
          const SizedBox(width: 12),
        ],
        ElevatedButton(
          onPressed: () => context.go('/login'),
          style: ElevatedButton.styleFrom(
            backgroundColor: AppColors.actionBlue,
            foregroundColor: Colors.white,
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          ),
          child: const Text('Login', style: TextStyle(fontWeight: FontWeight.w700)),
        ),
        const SizedBox(width: 16),
      ],
    );
  }
}

class _NavLink extends StatelessWidget {
  final String label;
  final VoidCallback onTap;
  const _NavLink({required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 10),
      child: TextButton(
        onPressed: onTap,
        child: Text(
          label,
          style: AppTextStyles.bodySmall.copyWith(
            color: AppColors.textSecondary,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }
}

// ─── Garibook Scenic Hero with Floating Search Widget ─────────
class _GaribookHeroSection extends StatelessWidget {
  final int activeTab;
  final ValueChanged<int> onTabChanged;

  const _GaribookHeroSection({
    required this.activeTab,
    required this.onTabChanged,
  });

  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);

    return Container(
      padding: EdgeInsets.symmetric(horizontal: isDesktop ? 32 : 16, vertical: 24),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1280),
          child: Column(
            children: [
              // Scenic Hero Banner
              ClipRRect(
                borderRadius: BorderRadius.circular(28),
                child: Stack(
                  children: [
                    // Background Scenic Image
                    CachedNetworkImage(
                      imageUrl:
                          'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=1600&auto=format&fit=crop&q=80',
                      height: isDesktop ? 460 : 380,
                      width: double.infinity,
                      fit: BoxFit.cover,
                    ),
                    // Gradient Shade
                    Container(
                      height: isDesktop ? 460 : 380,
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.centerLeft,
                          end: Alignment.centerRight,
                          colors: [
                            Colors.black.withValues(alpha: 0.65),
                            Colors.black.withValues(alpha: 0.25),
                            Colors.transparent,
                          ],
                        ),
                      ),
                    ),
                    // Hero Content Text
                    Positioned(
                      left: isDesktop ? 48 : 24,
                      top: isDesktop ? 60 : 40,
                      right: isDesktop ? 400 : 24,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Assurance of\nEffortless Vehicle Swaps',
                            style: (isDesktop ? AppTextStyles.displayMedium : AppTextStyles.headlineLarge).copyWith(
                              color: Colors.white,
                              fontWeight: FontWeight.w900,
                              height: 1.15,
                            ),
                          ).animate().fadeIn(duration: 500.ms).slideY(begin: 0.1),
                          const SizedBox(height: 16),
                          Text(
                            'Choose your desired car, trade your existing vehicle, and enjoy transparent valuations with SWAPEX verified owners.',
                            style: AppTextStyles.bodyMedium.copyWith(
                              color: Colors.white.withValues(alpha: 0.9),
                            ),
                          ).animate().fadeIn(duration: 500.ms, delay: 100.ms),
                          const SizedBox(height: 28),
                          ElevatedButton.icon(
                            onPressed: () => context.go('/browse'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.accent,
                              foregroundColor: AppColors.primary,
                              padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 16),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
                            ),
                            icon: const Text('Explore Swaps', style: TextStyle(fontWeight: FontWeight.w800)),
                            label: const Icon(Icons.arrow_forward_rounded, size: 18),
                          ).animate().fadeIn(duration: 500.ms, delay: 200.ms),
                        ],
                      ),
                    ),
                  ],
                ),
              ),

              // Floating Unified Search Booking Card (Garibook style)
              Transform.translate(
                offset: const Offset(0, -36),
                child: Padding(
                  padding: EdgeInsets.symmetric(horizontal: isDesktop ? 36 : 8),
                  child: Container(
                    decoration: BoxDecoration(
                      color: AppColors.surface,
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withValues(alpha: 0.12),
                          blurRadius: 36,
                          offset: const Offset(0, 12),
                        ),
                      ],
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Tab Selector
                        Padding(
                          padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
                          child: Row(
                            children: [
                              _SearchTabPill(
                                label: 'Car Swap',
                                isSelected: activeTab == 0,
                                onTap: () => onTabChanged(0),
                              ),
                              const SizedBox(width: 8),
                              _SearchTabPill(
                                label: 'Marketplace Sale',
                                isSelected: activeTab == 1,
                                onTap: () => onTabChanged(1),
                              ),
                              const SizedBox(width: 8),
                              _SearchTabPill(
                                label: 'Delivery / Escrow',
                                isSelected: activeTab == 2,
                                onTap: () => onTabChanged(2),
                              ),
                            ],
                          ),
                        ),
                        const Divider(height: 24),

                        // 4 Segmented Fields
                        isDesktop
                            ? Padding(
                                padding: const EdgeInsets.fromLTRB(24, 4, 24, 24),
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: _SearchSegment(
                                        icon: Icons.directions_car_rounded,
                                        title: 'Choose Vehicle Type',
                                        subtitle: 'Sedan, SUV, Coupe ⌄',
                                        onTap: () => context.go('/browse'),
                                      ),
                                    ),
                                    const _VerticalLine(),
                                    Expanded(
                                      child: _SearchSegment(
                                        icon: Icons.my_location_rounded,
                                        title: 'Current Location',
                                        subtitle: 'San Francisco, US',
                                        iconColor: AppColors.accent,
                                        onTap: () {},
                                      ),
                                    ),
                                    const _VerticalLine(),
                                    Expanded(
                                      child: _SearchSegment(
                                        icon: Icons.pin_drop_rounded,
                                        title: 'Target Make / Model',
                                        subtitle: 'Porsche, Audi, BMW',
                                        iconColor: AppColors.actionBlue,
                                        onTap: () => context.go('/browse'),
                                      ),
                                    ),
                                    const _VerticalLine(),
                                    Expanded(
                                      child: _SearchSegment(
                                        icon: Icons.calendar_month_rounded,
                                        title: 'Swap Schedule',
                                        subtitle: 'Flexible / Immediate',
                                        onTap: () {},
                                      ),
                                    ),
                                    const SizedBox(width: 16),
                                    ElevatedButton.icon(
                                      onPressed: () => context.go('/browse'),
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor: AppColors.actionBlue,
                                        foregroundColor: Colors.white,
                                        padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 20),
                                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                                      ),
                                      icon: const Text('Continue', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                                      label: const Icon(Icons.arrow_forward_rounded, size: 18),
                                    ),
                                  ],
                                ),
                              )
                            : Padding(
                                padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
                                child: Column(
                                  children: [
                                    _SearchSegment(
                                      icon: Icons.directions_car_rounded,
                                      title: 'Choose Vehicle Type',
                                      subtitle: 'Sedan, SUV, Coupe ⌄',
                                      onTap: () => context.go('/browse'),
                                    ),
                                    const Divider(height: 16),
                                    _SearchSegment(
                                      icon: Icons.my_location_rounded,
                                      title: 'Location',
                                      subtitle: 'San Francisco, US',
                                      iconColor: AppColors.accent,
                                      onTap: () {},
                                    ),
                                    const SizedBox(height: 16),
                                    SizedBox(
                                      width: double.infinity,
                                      child: ElevatedButton.icon(
                                        onPressed: () => context.go('/browse'),
                                        style: ElevatedButton.styleFrom(
                                          backgroundColor: AppColors.actionBlue,
                                          foregroundColor: Colors.white,
                                          padding: const EdgeInsets.symmetric(vertical: 16),
                                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                                        ),
                                        icon: const Text('Search Vehicles', style: TextStyle(fontWeight: FontWeight.bold)),
                                        label: const Icon(Icons.arrow_forward_rounded, size: 18),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SearchTabPill extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _SearchTabPill({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primary : Colors.transparent,
          borderRadius: BorderRadius.circular(20),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? Colors.white : AppColors.textSecondary,
            fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
            fontSize: 13,
          ),
        ),
      ),
    );
  }
}

class _SearchSegment extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final Color? iconColor;
  final VoidCallback onTap;

  const _SearchSegment({
    required this.icon,
    required this.title,
    required this.subtitle,
    this.iconColor,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
        child: Row(
          children: [
            Icon(icon, color: iconColor ?? AppColors.textTertiary, size: 20),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary, fontSize: 11)),
                  Text(subtitle, style: AppTextStyles.bodySmall.copyWith(fontWeight: FontWeight.w700, color: AppColors.textPrimary), maxLines: 1, overflow: TextOverflow.ellipsis),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _VerticalLine extends StatelessWidget {
  const _VerticalLine();
  @override
  Widget build(BuildContext context) {
    return Container(width: 1, height: 40, color: AppColors.divider, margin: const EdgeInsets.symmetric(horizontal: 8));
  }
}

// ─── Popular Brand Categories (Auto Ultimate Style) ───────────
class _BrandCategoryBar extends StatelessWidget {
  static const categories = [
    {'name': 'Sedan', 'count': '18 Cars', 'icon': Icons.directions_car_rounded},
    {'name': 'Coupe', 'count': '9 Cars', 'icon': Icons.sports_motorsports_rounded},
    {'name': 'Hatchback', 'count': '12 Cars', 'icon': Icons.electric_car_rounded},
    {'name': 'SUV & 4WD', 'count': '15 Cars', 'icon': Icons.terrain_rounded},
    {'name': 'Convertible', 'count': '6 Cars', 'icon': Icons.wb_sunny_outlined},
  ];

  @override
  Widget build(BuildContext context) {
    final padding = Responsive.horizontalPadding(context);

    return Padding(
      padding: padding,
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1280),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'From One City to Another, From One Car to Another',
                style: AppTextStyles.headlineLarge.copyWith(fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 4),
              Text(
                'Browse certified vehicle exchange categories across top automotive makers',
                style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary),
              ),
              const SizedBox(height: 24),
              SizedBox(
                height: 90,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: categories.length,
                  separatorBuilder: (_, __) => const SizedBox(width: 16),
                  itemBuilder: (context, index) {
                    final item = categories[index];
                    return InkWell(
                      onTap: () => context.go('/browse'),
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        width: 190,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: AppColors.surfaceVariant,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Icon(item['icon'] as IconData, color: AppColors.primary, size: 22),
                            ),
                            const SizedBox(width: 12),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Text(item['name'] as String, style: AppTextStyles.titleSmall.copyWith(fontSize: 14)),
                                Text(item['count'] as String, style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary)),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 48),
            ],
          ),
        ),
      ),
    );
  }
}

// ─── Stats Section ───────────────────────────────────────────
class _StatsSection extends StatelessWidget {
  static const stats = [
    {'value': '10K+', 'label': 'Active Users'},
    {'value': '5K+', 'label': 'Vehicles Listed'},
    {'value': '2K+', 'label': 'Successful Swaps'},
    {'value': '4.9★', 'label': 'Average Rating'},
  ];

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(color: AppColors.primary),
      padding: const EdgeInsets.symmetric(vertical: 48),
      child: Padding(
        padding: Responsive.horizontalPadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1280),
            child: Wrap(
              alignment: WrapAlignment.spaceEvenly,
              spacing: 24,
              runSpacing: 24,
              children: stats.asMap().entries.map((entry) {
                return SizedBox(
                  width: Responsive.isMobile(context) ? 140 : 200,
                  child: Column(
                    children: [
                      Text(entry.value['value']!, style: AppTextStyles.stat.copyWith(color: Colors.white)),
                      const SizedBox(height: 4),
                      Text(entry.value['label']!, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
                    ],
                  ).animate().fadeIn(duration: 500.ms, delay: (entry.key * 100).ms),
                );
              }).toList(),
            ),
          ),
        ),
      ),
    );
  }
}

// ─── Dual Platform Section ───────────────────────────────────
class _DualPlatformSection extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);
    return Padding(
      padding: EdgeInsets.symmetric(vertical: isDesktop ? 80 : 48),
      child: Padding(
        padding: Responsive.horizontalPadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1280),
            child: Column(
              children: [
                Text('Two Platforms, One Destination', style: (isDesktop ? AppTextStyles.displaySmall : AppTextStyles.headlineLarge).copyWith(color: AppColors.textPrimary), textAlign: TextAlign.center),
                const SizedBox(height: 12),
                Text('Whether you want to swap vehicles or sell for cash, we\'ve got you covered', style: AppTextStyles.bodyLarge.copyWith(color: AppColors.textSecondary), textAlign: TextAlign.center),
                const SizedBox(height: 48),
                isDesktop
                    ? Row(
                        children: [
                          Expanded(child: _PlatformCard(
                            title: 'Vehicle Exchange', icon: Icons.swap_horiz_rounded, color: AppColors.actionBlue,
                            description: 'Trade your vehicle for another without spending cash.',
                            features: const ['List vehicles for swapping', 'AI-powered match suggestions', 'Digital swap agreements', 'VinAudit vehicle reports'],
                            buttonLabel: 'Start Swapping', buttonColor: AppColors.actionBlue,
                          )),
                          const SizedBox(width: 24),
                          Expanded(child: _PlatformCard(
                            title: 'Premium Marketplace', icon: Icons.star_rounded, color: AppColors.accent,
                            description: 'Sell your vehicle for cash to verified buyers.',
                            features: const ['List vehicles for sale', 'Featured listing placement', 'Professional sales agreements', 'Buyer verification'],
                            buttonLabel: 'Start Selling', buttonColor: AppColors.accent,
                          )),
                        ],
                      )
                    : Column(
                        children: [
                          _PlatformCard(
                            title: 'Vehicle Exchange', icon: Icons.swap_horiz_rounded, color: AppColors.actionBlue,
                            description: 'Trade your vehicle for another without spending cash.',
                            features: const ['List vehicles for swapping', 'AI-powered match suggestions', 'Digital swap agreements', 'VinAudit vehicle reports'],
                            buttonLabel: 'Start Swapping', buttonColor: AppColors.actionBlue,
                          ),
                          const SizedBox(height: 20),
                          _PlatformCard(
                            title: 'Premium Marketplace', icon: Icons.star_rounded, color: AppColors.accent,
                            description: 'Sell your vehicle for cash to verified buyers.',
                            features: const ['List vehicles for sale', 'Featured listing placement', 'Professional sales agreements', 'Buyer verification'],
                            buttonLabel: 'Start Selling', buttonColor: AppColors.accent,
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

class _PlatformCard extends StatelessWidget {
  final String title;
  final IconData icon;
  final Color color;
  final String description;
  final List<String> features;
  final String buttonLabel;
  final Color buttonColor;

  const _PlatformCard({
    required this.title, required this.icon, required this.color,
    required this.description, required this.features,
    required this.buttonLabel, required this.buttonColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(32),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: color.withValues(alpha: 0.25), width: 2),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.04), blurRadius: 20, offset: const Offset(0, 4))],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 56, height: 56,
            decoration: BoxDecoration(color: color.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(16)),
            child: Icon(icon, size: 28, color: color),
          ),
          const SizedBox(height: 20),
          Text(title, style: AppTextStyles.headlineSmall.copyWith(color: AppColors.textPrimary)),
          const SizedBox(height: 8),
          Text(description, style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
          const SizedBox(height: 20),
          ...features.map((f) => Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Row(
              children: [
                Icon(Icons.check_circle, size: 18, color: color),
                const SizedBox(width: 10),
                Expanded(child: Text(f, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary))),
              ],
            ),
          )),
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity, height: 48,
            child: ElevatedButton.icon(
              onPressed: () => context.go('/register'),
              style: ElevatedButton.styleFrom(backgroundColor: buttonColor),
              icon: Text(buttonLabel),
              label: const Icon(Icons.arrow_forward, size: 18),
            ),
          ),
        ],
      ),
    ).animate().fadeIn(duration: 500.ms).slideY(begin: 0.05);
  }
}

// ─── Features Section ────────────────────────────────────────
class _FeaturesSection extends StatelessWidget {
  static const features = [
    {'icon': Icons.verified_user_rounded, 'title': 'Verified Listings', 'desc': 'Every vehicle verified for ownership and history with VinAudit reports'},
    {'icon': Icons.description_rounded, 'title': 'Legal Protection', 'desc': 'Professional swap agreements and bills of sale generated automatically'},
    {'icon': Icons.auto_awesome_rounded, 'title': 'AI-Powered Matching', 'desc': 'Smart algorithms find your perfect swap partner or buyer'},
    {'icon': Icons.chat_rounded, 'title': 'Secure Communication', 'desc': 'Built-in messaging system to negotiate safely'},
    {'icon': Icons.attach_money_rounded, 'title': 'Fair Valuations', 'desc': 'AI-driven market valuations ensure you get the best deal'},
    {'icon': Icons.people_rounded, 'title': 'Trusted Community', 'desc': 'Verified users with ratings and transaction history'},
  ];

  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);
    final columns = Responsive.gridColumns(context).clamp(1, 3);
    return Container(
      color: AppColors.surfaceVariant,
      padding: EdgeInsets.symmetric(vertical: isDesktop ? 80 : 48),
      child: Padding(
        padding: Responsive.horizontalPadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1280),
            child: Column(
              children: [
                Text('Everything You Need to Trade Safely', style: (isDesktop ? AppTextStyles.displaySmall : AppTextStyles.headlineLarge).copyWith(color: AppColors.textPrimary), textAlign: TextAlign.center),
                const SizedBox(height: 12),
                Text('Built with security, transparency, and ease of use in mind', style: AppTextStyles.bodyLarge.copyWith(color: AppColors.textSecondary), textAlign: TextAlign.center),
                const SizedBox(height: 48),
                GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: columns,
                    crossAxisSpacing: 20,
                    mainAxisSpacing: 20,
                    childAspectRatio: columns == 1 ? 2.5 : 1.4,
                  ),
                  itemCount: features.length,
                  itemBuilder: (context, i) {
                    final f = features[i];
                    return Container(
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        color: AppColors.surface,
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.04), blurRadius: 16, offset: const Offset(0, 4))],
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Container(
                            width: 48, height: 48,
                            decoration: BoxDecoration(color: AppColors.actionBlue.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12)),
                            child: Icon(f['icon'] as IconData, size: 24, color: AppColors.actionBlue),
                          ),
                          const SizedBox(height: 16),
                          Text(f['title'] as String, style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary)),
                          const SizedBox(height: 8),
                          Text(f['desc'] as String, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary), maxLines: 3, overflow: TextOverflow.ellipsis),
                        ],
                      ),
                    ).animate().fadeIn(duration: 400.ms, delay: (i * 80).ms).slideY(begin: 0.05);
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

// ─── How It Works Section ────────────────────────────────────
class _HowItWorksSection extends StatelessWidget {
  static const steps = [
    {'step': '1', 'title': 'List Your Vehicle', 'desc': 'Create a detailed listing with photos and vehicle history'},
    {'step': '2', 'title': 'Find Your Match', 'desc': 'Browse listings or get AI-powered match suggestions'},
    {'step': '3', 'title': 'Negotiate & Agree', 'desc': 'Message securely and agree on terms'},
    {'step': '4', 'title': 'Complete the Deal', 'desc': 'Sign digital agreements and make the swap or sale'},
  ];

  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);
    return Padding(
      padding: EdgeInsets.symmetric(vertical: isDesktop ? 80 : 48),
      child: Padding(
        padding: Responsive.horizontalPadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1280),
            child: Column(
              children: [
                Text('How SWAPEX Works', style: (isDesktop ? AppTextStyles.displaySmall : AppTextStyles.headlineLarge).copyWith(color: AppColors.textPrimary), textAlign: TextAlign.center),
                const SizedBox(height: 12),
                Text('Get started in minutes', style: AppTextStyles.bodyLarge.copyWith(color: AppColors.textSecondary), textAlign: TextAlign.center),
                const SizedBox(height: 48),
                Wrap(
                  spacing: 24,
                  runSpacing: 32,
                  alignment: WrapAlignment.center,
                  children: steps.asMap().entries.map((entry) {
                    final s = entry.value;
                    return SizedBox(
                      width: isDesktop ? 250 : 300,
                      child: Column(
                        children: [
                          Container(
                            width: 64, height: 64,
                            decoration: const BoxDecoration(color: AppColors.primary, shape: BoxShape.circle),
                            child: Center(child: Text(s['step']!, style: const TextStyle(color: AppColors.accent, fontSize: 24, fontWeight: FontWeight.w900))),
                          ),
                          const SizedBox(height: 16),
                          Text(s['title']!, style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary), textAlign: TextAlign.center),
                          const SizedBox(height: 8),
                          Text(s['desc']!, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary), textAlign: TextAlign.center),
                        ],
                      ).animate().fadeIn(duration: 400.ms, delay: (entry.key * 100).ms),
                    );
                  }).toList(),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

// ─── Why Swap Section ────────────────────────────────────────
class _WhySwapSection extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);
    final columns = Responsive.gridColumns(context).clamp(1, 3);
    return Container(
      decoration: const BoxDecoration(gradient: AppColors.blueGradient),
      padding: EdgeInsets.symmetric(vertical: isDesktop ? 80 : 48),
      child: Padding(
        padding: Responsive.horizontalPadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1280),
            child: Column(
              children: [
                Text('Why Users Choose to Swap', style: (isDesktop ? AppTextStyles.displaySmall : AppTextStyles.headlineLarge).copyWith(color: AppColors.textPrimary), textAlign: TextAlign.center),
                const SizedBox(height: 12),
                Text("Life changes. Your vehicle should too—without the debt.", style: AppTextStyles.bodyLarge.copyWith(color: AppColors.textSecondary), textAlign: TextAlign.center),
                const SizedBox(height: 48),
                GridView.count(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  crossAxisCount: columns,
                  crossAxisSpacing: 20,
                  mainAxisSpacing: 20,
                  childAspectRatio: columns == 1 ? 2.2 : 1.0,
                  children: const [
                    _ReasonCard(icon: Icons.people_rounded, color: AppColors.actionBlue, title: 'Growing Family', desc: 'Swap to a bigger, family-friendly vehicle without taking on a new loan.'),
                    _ReasonCard(icon: Icons.favorite_rounded, color: Color(0xFF9333EA), title: 'Empty Nesters', desc: 'Easily downsize to a smaller car—no extra cost, no dealership hassle.'),
                    _ReasonCard(icon: Icons.bolt_rounded, color: AppColors.accent, title: 'Something New', desc: 'Get a fresh ride by matching with someone who wants the same.'),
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

class _ReasonCard extends StatelessWidget {
  final IconData icon;
  final Color color;
  final String title;
  final String desc;
  const _ReasonCard({required this.icon, required this.color, required this.title, required this.desc});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(28),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.06), blurRadius: 24, offset: const Offset(0, 8))],
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 64, height: 64,
            decoration: BoxDecoration(color: color.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(16)),
            child: Icon(icon, size: 32, color: color),
          ),
          const SizedBox(height: 16),
          Text(title, style: AppTextStyles.titleMedium.copyWith(color: AppColors.textPrimary), textAlign: TextAlign.center),
          const SizedBox(height: 8),
          Text(desc, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary), textAlign: TextAlign.center, maxLines: 3, overflow: TextOverflow.ellipsis),
        ],
      ),
    ).animate().fadeIn(duration: 500.ms);
  }
}

// ─── CTA Section ─────────────────────────────────────────────
class _CTASection extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      color: AppColors.primary,
      padding: const EdgeInsets.symmetric(vertical: 80),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 700),
          child: Padding(
            padding: Responsive.horizontalPadding(context),
            child: Column(
              children: [
                Text('Ready to Start Trading?', style: AppTextStyles.displaySmall.copyWith(color: Colors.white), textAlign: TextAlign.center)
                    .animate().fadeIn(duration: 600.ms),
                const SizedBox(height: 16),
                Text('Join thousands of drivers and verified traders who trust SWAPEX', style: AppTextStyles.bodyLarge.copyWith(color: AppColors.textTertiary), textAlign: TextAlign.center),
                const SizedBox(height: 32),
                Wrap(
                  spacing: 12,
                  runSpacing: 12,
                  alignment: WrapAlignment.center,
                  children: [
                    SizedBox(
                      height: 52,
                      child: ElevatedButton.icon(
                        onPressed: () => context.go('/register'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.actionBlue,
                          foregroundColor: Colors.white,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
                        ),
                        icon: const Text('Get Started Free'),
                        label: const Icon(Icons.arrow_forward, size: 18),
                      ),
                    ),
                    SizedBox(
                      height: 52,
                      child: OutlinedButton(
                        onPressed: () => context.go('/pricing'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Colors.white,
                          side: const BorderSide(color: Colors.white38),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
                        ),
                        child: const Text('View Pricing'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                Text('14-day free trial • No credit card required • Cancel anytime', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary), textAlign: TextAlign.center),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

// ─── Footer ──────────────────────────────────────────────────
class _FooterSection extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      color: const Color(0xFF070C18),
      padding: const EdgeInsets.symmetric(vertical: 40),
      child: Padding(
        padding: Responsive.horizontalPadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1280),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 32, height: 32,
                          decoration: BoxDecoration(color: AppColors.actionBlue, borderRadius: BorderRadius.circular(8)),
                          child: const Center(child: Icon(Icons.swap_calls_rounded, color: Colors.white, size: 18)),
                        ),
                        const SizedBox(width: 10),
                        Text('SWAPEX', style: AppTextStyles.titleMedium.copyWith(color: Colors.white, fontWeight: FontWeight.w800)),
                      ],
                    ),
                    Wrap(
                      spacing: 20,
                      children: [
                        TextButton(onPressed: () => context.go('/pricing'), child: Text('Pricing', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary))),
                        TextButton(onPressed: () => context.go('/financing'), child: Text('Financing', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary))),
                        TextButton(onPressed: () => context.go('/login'), child: Text('Sign In', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary))),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                const Divider(color: Colors.white12),
                const SizedBox(height: 16),
                Text('© 2026 SWAPEX. Auto Ultimate & Garibook Inspired Edition.', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary), textAlign: TextAlign.center),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
