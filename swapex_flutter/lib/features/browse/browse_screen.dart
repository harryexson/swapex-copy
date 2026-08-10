import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:go_router/go_router.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/models/vehicle_model.dart';
import '../../core/providers/app_providers.dart';
import '../../core/services/auth_service.dart';
import '../../core/widgets/shared_widgets.dart';

class BrowseScreen extends ConsumerStatefulWidget {
  const BrowseScreen({super.key});

  @override
  ConsumerState<BrowseScreen> createState() => _BrowseScreenState();
}

class _BrowseScreenState extends ConsumerState<BrowseScreen> {
  String _searchTerm = '';
  String _rentalType = 'Per hour'; // 'Any', 'Per day', 'Per hour'
  bool _availableNowOnly = false;
  double _minPrice = 19.00;
  double _maxPrice = 98.50;
  final Set<String> _selectedBodyTypes = {'sedan', 'coupe', 'hatchback', 'crossover', 'van'};
  String _transmission = 'Any';
  String _sortBy = 'popular';

  @override
  Widget build(BuildContext context) {
    final allVehicles = ref.watch(allVehiclesProvider);
    final currentUser = ref.watch(currentUserProvider).valueOrNull;
    final isDesktop = Responsive.isDesktop(context);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: Column(
        children: [
          // ─── Auto Ultimate Top Status Bar ──────────────────
          _TopStatusBar(),
          const Divider(height: 1),

          // ─── Main View ─────────────────────────────────────
          Expanded(
            child: allVehicles.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, __) => Center(child: Text('Error: $e')),
              data: (vehicles) {
                final filtered = _applyFilters(vehicles, currentUser?.email);

                if (isDesktop) {
                  return Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Auto Ultimate Left Filter Sidebar
                      SizedBox(
                        width: 310,
                        child: SingleChildScrollView(
                          padding: const EdgeInsets.fromLTRB(24, 20, 16, 32),
                          child: _AutoUltimateFilterPanel(
                            rentalType: _rentalType,
                            availableNowOnly: _availableNowOnly,
                            minPrice: _minPrice,
                            maxPrice: _maxPrice,
                            selectedBodyTypes: _selectedBodyTypes,
                            transmission: _transmission,
                            onRentalTypeChanged: (v) => setState(() => _rentalType = v),
                            onAvailableNowChanged: (v) => setState(() => _availableNowOnly = v),
                            onPriceRangeChanged: (min, max) => setState(() {
                              _minPrice = min;
                              _maxPrice = max;
                            }),
                            onBodyTypeToggled: (type, checked) {
                              setState(() {
                                if (checked) {
                                  _selectedBodyTypes.add(type);
                                } else {
                                  _selectedBodyTypes.remove(type);
                                }
                              });
                            },
                            onTransmissionChanged: (v) => setState(() => _transmission = v),
                            onResetAll: _resetAllFilters,
                          ),
                        ),
                      ),
                      const VerticalDivider(width: 1),

                      // Right Content Grid
                      Expanded(
                        child: Padding(
                          padding: const EdgeInsets.fromLTRB(28, 20, 28, 24),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              _ContentHeader(
                                count: filtered.length,
                                searchTerm: _searchTerm,
                                onSearchChanged: (v) => setState(() => _searchTerm = v),
                                sortBy: _sortBy,
                                onSortChanged: (v) => setState(() => _sortBy = v),
                              ),
                              const SizedBox(height: 20),
                              Expanded(
                                child: _VehicleCardsGrid(vehicles: filtered, columns: 3),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  );
                }

                // Mobile Layout
                return SingleChildScrollView(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _ContentHeader(
                        count: filtered.length,
                        searchTerm: _searchTerm,
                        onSearchChanged: (v) => setState(() => _searchTerm = v),
                        sortBy: _sortBy,
                        onSortChanged: (v) => setState(() => _sortBy = v),
                        onOpenMobileFilters: () => _showMobileFilterModal(context),
                      ),
                      const SizedBox(height: 16),
                      _VehicleCardsGrid(vehicles: filtered, columns: 1),
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  List<Vehicle> _applyFilters(List<Vehicle> vehicles, String? userEmail) {
    return vehicles.where((v) {
      if (_searchTerm.isNotEmpty) {
        final q = _searchTerm.toLowerCase();
        final match = v.make.toLowerCase().contains(q) ||
            v.model.toLowerCase().contains(q) ||
            (v.trim?.toLowerCase().contains(q) ?? false);
        if (!match) return false;
      }
      if (_selectedBodyTypes.isNotEmpty && v.bodyType != null) {
        if (!_selectedBodyTypes.contains(v.bodyType!.toLowerCase())) {
          return false;
        }
      }
      if (_transmission != 'Any' && v.transmission != null) {
        if (v.transmission!.toLowerCase() != _transmission.toLowerCase()) {
          return false;
        }
      }
      return true;
    }).toList();
  }

  void _resetAllFilters() {
    setState(() {
      _searchTerm = '';
      _rentalType = 'Per hour';
      _availableNowOnly = false;
      _minPrice = 19.00;
      _maxPrice = 98.50;
      _selectedBodyTypes.addAll(['sedan', 'coupe', 'hatchback', 'crossover', 'van', 'suv']);
      _transmission = 'Any';
      _sortBy = 'popular';
    });
  }

  void _showMobileFilterModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppColors.surface,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (_) => DraggableScrollableSheet(
        initialChildSize: 0.85,
        maxChildSize: 0.95,
        expand: false,
        builder: (_, controller) => SingleChildScrollView(
          controller: controller,
          padding: const EdgeInsets.all(24),
          child: _AutoUltimateFilterPanel(
            rentalType: _rentalType,
            availableNowOnly: _availableNowOnly,
            minPrice: _minPrice,
            maxPrice: _maxPrice,
            selectedBodyTypes: _selectedBodyTypes,
            transmission: _transmission,
            onRentalTypeChanged: (v) {
              setState(() => _rentalType = v);
              Navigator.pop(context);
            },
            onAvailableNowChanged: (v) => setState(() => _availableNowOnly = v),
            onPriceRangeChanged: (min, max) => setState(() {
              _minPrice = min;
              _maxPrice = max;
            }),
            onBodyTypeToggled: (type, checked) {
              setState(() {
                if (checked) {
                  _selectedBodyTypes.add(type);
                } else {
                  _selectedBodyTypes.remove(type);
                }
              });
            },
            onTransmissionChanged: (v) {
              setState(() => _transmission = v);
              Navigator.pop(context);
            },
            onResetAll: () {
              _resetAllFilters();
              Navigator.pop(context);
            },
          ),
        ),
      ),
    );
  }
}

// ─── Auto Ultimate Top Status Bar ────────────────────────────
class _TopStatusBar extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      height: 52,
      color: AppColors.surface,
      padding: const EdgeInsets.symmetric(horizontal: 24),
      child: Row(
        children: [
          Row(
            children: [
              const Icon(Icons.access_time_rounded, size: 16, color: AppColors.textTertiary),
              const SizedBox(width: 6),
              Text(
                '01:48 PM (UTC -7)',
                style: AppTextStyles.labelSmall.copyWith(
                  color: AppColors.textSecondary,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          const SizedBox(width: 24),
          Row(
            children: [
              const Icon(Icons.navigation_outlined, size: 16, color: AppColors.textTertiary),
              const SizedBox(width: 6),
              Text(
                'San Francisco, US',
                style: AppTextStyles.labelSmall.copyWith(
                  color: AppColors.textSecondary,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          const Spacer(),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: AppColors.successLight,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Row(
              children: [
                Icon(Icons.check_circle, size: 12, color: AppColors.successDark),
                SizedBox(width: 4),
                Text(
                  'Verified Exchange Active',
                  style: TextStyle(fontSize: 10, color: AppColors.successDark, fontWeight: FontWeight.bold),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// ─── Auto Ultimate Left Filter Panel ─────────────────────────
class _AutoUltimateFilterPanel extends StatelessWidget {
  final String rentalType;
  final bool availableNowOnly;
  final double minPrice;
  final double maxPrice;
  final Set<String> selectedBodyTypes;
  final String transmission;
  final ValueChanged<String> onRentalTypeChanged;
  final ValueChanged<bool> onAvailableNowChanged;
  final Function(double min, double max) onPriceRangeChanged;
  final Function(String type, bool checked) onBodyTypeToggled;
  final ValueChanged<String> onTransmissionChanged;
  final VoidCallback onResetAll;

  const _AutoUltimateFilterPanel({
    required this.rentalType,
    required this.availableNowOnly,
    required this.minPrice,
    required this.maxPrice,
    required this.selectedBodyTypes,
    required this.transmission,
    required this.onRentalTypeChanged,
    required this.onAvailableNowChanged,
    required this.onPriceRangeChanged,
    required this.onBodyTypeToggled,
    required this.onTransmissionChanged,
    required this.onResetAll,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Filter By Header
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Filter by', style: AppTextStyles.titleMedium.copyWith(fontWeight: FontWeight.w700)),
            InkWell(
              onTap: onResetAll,
              child: Text(
                'Reset all  ×',
                style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary),
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),

        // RENTAL / SWAP TYPE PILLS
        Text('RENTAL / SWAP TYPE', style: AppTextStyles.overline.copyWith(color: AppColors.textTertiary)),
        const SizedBox(height: 8),
        Row(
          children: ['Any', 'Per day', 'Per hour'].map((type) {
            final isSelected = rentalType == type;
            return Expanded(
              child: Padding(
                padding: const EdgeInsets.only(right: 6),
                child: InkWell(
                  onTap: () => onRentalTypeChanged(type),
                  borderRadius: BorderRadius.circular(8),
                  child: Container(
                    padding: const EdgeInsets.symmetric(vertical: 8),
                    decoration: BoxDecoration(
                      color: isSelected ? AppColors.surface : AppColors.surfaceVariant,
                      borderRadius: BorderRadius.circular(8),
                      border: isSelected ? Border.all(color: AppColors.primary, width: 1.5) : null,
                    ),
                    child: Center(
                      child: Text(
                        type,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                          color: isSelected ? AppColors.primary : AppColors.textSecondary,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            );
          }).toList(),
        ),
        const SizedBox(height: 20),

        // AVAILABLE NOW ONLY SWITCH
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'AVAILABLE NOW ONLY',
              style: AppTextStyles.overline.copyWith(color: AppColors.textTertiary),
            ),
            Switch(
              value: availableNowOnly,
              onChanged: onAvailableNowChanged,
            ),
          ],
        ),
        const SizedBox(height: 20),

        // PRICE RANGE HISTOGRAM (Auto Ultimate Style)
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('PRICE RANGE / HOUR', style: AppTextStyles.overline.copyWith(color: AppColors.textTertiary)),
            const Icon(Icons.keyboard_arrow_up_rounded, size: 18, color: AppColors.textTertiary),
          ],
        ),
        const SizedBox(height: 12),
        const _HistogramBarChart(),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.surfaceVariant,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('FROM', style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary, fontSize: 10)),
                    Text('\$$minPrice', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.surfaceVariant,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('TO', style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary, fontSize: 10)),
                    Text('\$$maxPrice', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 24),

        // COLLAPSIBLE ACCORDIONS
        _AccordionRow(title: 'CAR BRAND'),
        const Divider(height: 20),
        _AccordionRow(title: 'CAR MODEL & YEAR'),
        const Divider(height: 20),

        // BODY TYPE CHECKBOX GRID (Auto Ultimate exact 2-column layout)
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('BODY TYPE', style: AppTextStyles.overline.copyWith(color: AppColors.textTertiary)),
            const Icon(Icons.keyboard_arrow_up_rounded, size: 18, color: AppColors.textTertiary),
          ],
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(
              child: Column(
                children: [
                  _BodyCheckbox(label: 'Sedan', value: selectedBodyTypes.contains('sedan'), onChanged: (v) => onBodyTypeToggled('sedan', v)),
                  _BodyCheckbox(label: 'Coupe', value: selectedBodyTypes.contains('coupe'), onChanged: (v) => onBodyTypeToggled('coupe', v)),
                  _BodyCheckbox(label: 'Pickup', value: selectedBodyTypes.contains('pickup'), onChanged: (v) => onBodyTypeToggled('pickup', v)),
                  _BodyCheckbox(label: 'Crossover', value: selectedBodyTypes.contains('crossover'), onChanged: (v) => onBodyTypeToggled('crossover', v)),
                ],
              ),
            ),
            Expanded(
              child: Column(
                children: [
                  _BodyCheckbox(label: 'Wagon', value: selectedBodyTypes.contains('wagon'), onChanged: (v) => onBodyTypeToggled('wagon', v)),
                  _BodyCheckbox(label: 'Hatchback', value: selectedBodyTypes.contains('hatchback'), onChanged: (v) => onBodyTypeToggled('hatchback', v)),
                  _BodyCheckbox(label: 'Sport coupe', value: selectedBodyTypes.contains('sport_coupe'), onChanged: (v) => onBodyTypeToggled('sport_coupe', v)),
                  _BodyCheckbox(label: 'Van', value: selectedBodyTypes.contains('van'), onChanged: (v) => onBodyTypeToggled('van', v)),
                ],
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),

        // TRANSMISSION PILLS
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('TRANSMISSION', style: AppTextStyles.overline.copyWith(color: AppColors.textTertiary)),
            const Icon(Icons.keyboard_arrow_up_rounded, size: 18, color: AppColors.textTertiary),
          ],
        ),
        const SizedBox(height: 8),
        Row(
          children: ['Any', 'Automatic', 'Manual'].map((tx) {
            final isSelected = transmission == tx;
            return Expanded(
              child: Padding(
                padding: const EdgeInsets.only(right: 6),
                child: InkWell(
                  onTap: () => onTransmissionChanged(tx),
                  borderRadius: BorderRadius.circular(8),
                  child: Container(
                    padding: const EdgeInsets.symmetric(vertical: 8),
                    decoration: BoxDecoration(
                      color: isSelected ? AppColors.surface : AppColors.surfaceVariant,
                      borderRadius: BorderRadius.circular(8),
                      border: isSelected ? Border.all(color: AppColors.primary, width: 1.5) : null,
                    ),
                    child: Center(
                      child: Text(
                        tx,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                          color: isSelected ? AppColors.primary : AppColors.textSecondary,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            );
          }).toList(),
        ),
      ],
    );
  }
}

class _HistogramBarChart extends StatelessWidget {
  const _HistogramBarChart();

  static const barHeights = [
    8.0, 12.0, 18.0, 24.0, 32.0, 42.0, 48.0, 44.0, 40.0, 34.0,
    28.0, 22.0, 18.0, 16.0, 20.0, 26.0, 30.0, 38.0, 36.0, 30.0,
    24.0, 18.0, 12.0, 10.0, 14.0, 18.0, 22.0, 28.0, 32.0, 34.0,
  ];

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 52,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: List.generate(barHeights.length, (i) {
          final isSelected = i >= 3 && i <= 24;
          return Expanded(
            child: Container(
              margin: const EdgeInsets.symmetric(horizontal: 1),
              height: barHeights[i],
              decoration: BoxDecoration(
                color: isSelected ? AppColors.primary : AppColors.surfaceVariant,
                borderRadius: const BorderRadius.vertical(top: Radius.circular(2)),
              ),
            ),
          );
        }),
      ),
    );
  }
}

class _AccordionRow extends StatelessWidget {
  final String title;
  const _AccordionRow({required this.title});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(title, style: AppTextStyles.overline.copyWith(color: AppColors.textTertiary)),
        const Icon(Icons.keyboard_arrow_down_rounded, size: 18, color: AppColors.textTertiary),
      ],
    );
  }
}

class _BodyCheckbox extends StatelessWidget {
  final String label;
  final bool value;
  final ValueChanged<bool> onChanged;

  const _BodyCheckbox({required this.label, required this.value, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: InkWell(
        onTap: () => onChanged(!value),
        child: Row(
          children: [
            Container(
              width: 16,
              height: 16,
              decoration: BoxDecoration(
                color: value ? AppColors.primary : Colors.transparent,
                borderRadius: BorderRadius.circular(4),
                border: Border.all(color: value ? AppColors.primary : AppColors.cardBorder, width: 1.5),
              ),
              child: value
                  ? const Center(child: Icon(Icons.check, size: 12, color: Colors.white))
                  : null,
            ),
            const SizedBox(width: 8),
            Text(label, style: AppTextStyles.bodySmall.copyWith(fontSize: 13)),
          ],
        ),
      ),
    );
  }
}

// ─── Content Header ──────────────────────────────────────────
class _ContentHeader extends StatelessWidget {
  final int count;
  final String searchTerm;
  final ValueChanged<String> onSearchChanged;
  final String sortBy;
  final ValueChanged<String> onSortChanged;
  final VoidCallback? onOpenMobileFilters;

  const _ContentHeader({
    required this.count,
    required this.searchTerm,
    required this.onSearchChanged,
    required this.sortBy,
    required this.onSortChanged,
    this.onOpenMobileFilters,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          '$count vehicles to rent / swap',
          style: AppTextStyles.headlineSmall.copyWith(fontWeight: FontWeight.w700),
        ),
        Row(
          children: [
            if (onOpenMobileFilters != null)
              IconButton.filled(
                onPressed: onOpenMobileFilters,
                icon: const Icon(Icons.filter_list_rounded),
                style: IconButton.styleFrom(backgroundColor: AppColors.primary),
              ),
          ],
        ),
      ],
    );
  }
}

// ─── Auto Ultimate Vehicle Cards Grid ────────────────────────
class _VehicleCardsGrid extends StatelessWidget {
  final List<Vehicle> vehicles;
  final int columns;

  const _VehicleCardsGrid({required this.vehicles, required this.columns});

  @override
  Widget build(BuildContext context) {
    if (vehicles.isEmpty) {
      return const EmptyState(
        icon: Icons.directions_car_rounded,
        title: 'No vehicles found',
        subtitle: 'Try adjusting your filters or search criteria.',
      );
    }

    return GridView.builder(
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: columns,
        crossAxisSpacing: 18,
        mainAxisSpacing: 18,
        childAspectRatio: 1.12,
      ),
      itemCount: vehicles.length,
      itemBuilder: (context, index) {
        final vehicle = vehicles[index];
        return _AutoUltimateCard(vehicle: vehicle);
      },
    );
  }
}

// ─── Auto Ultimate Card (Exact Studio Look) ──────────────────
class _AutoUltimateCard extends StatefulWidget {
  final Vehicle vehicle;
  const _AutoUltimateCard({required this.vehicle});

  @override
  State<_AutoUltimateCard> createState() => _AutoUltimateCardState();
}

class _AutoUltimateCardState extends State<_AutoUltimateCard> {
  bool _isLiked = false;

  @override
  void initState() {
    super.initState();
    _isLiked = widget.vehicle.isFavorite;
  }

  @override
  Widget build(BuildContext context) {
    final v = widget.vehicle;

    return Material(
      color: AppColors.surface,
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        onTap: () => context.go('/vehicle/${v.id}'),
        borderRadius: BorderRadius.circular(20),
        child: Container(
          padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.03),
                blurRadius: 20,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Top Metadata Bar: 🚶 120m (4 min) | ⭐ 4.7 (109) | ♡
              Row(
                children: [
                  const Icon(Icons.directions_walk_rounded, size: 14, color: AppColors.textSecondary),
                  const SizedBox(width: 2),
                  Text(
                    '${v.distanceMeters}m (${v.walkingMinutes} min)',
                    style: AppTextStyles.labelSmall.copyWith(fontSize: 11, color: AppColors.textSecondary, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(width: 10),
                  const Icon(Icons.star_rounded, size: 14, color: AppColors.starGold),
                  const SizedBox(width: 2),
                  Text(
                    '${v.rating} (${v.reviewCount})',
                    style: AppTextStyles.labelSmall.copyWith(fontSize: 11, color: AppColors.textSecondary, fontWeight: FontWeight.w600),
                  ),
                  const Spacer(),
                  GestureDetector(
                    onTap: () => setState(() => _isLiked = !_isLiked),
                    child: Icon(
                      _isLiked ? Icons.favorite_rounded : Icons.favorite_border_rounded,
                      color: _isLiked ? AppColors.heartRed : AppColors.textTertiary,
                      size: 18,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 6),

              // Studio Photo
              Expanded(
                child: Center(
                  child: CachedNetworkImage(
                    imageUrl: v.primaryPhotoUrl,
                    fit: BoxFit.contain,
                    placeholder: (_, __) => Container(color: AppColors.surfaceVariant),
                    errorWidget: (_, __, ___) => const Icon(Icons.directions_car, size: 48, color: AppColors.textTertiary),
                  ),
                ),
              ),

              // Vehicle Title & Sub-Specs
              Text(
                v.displayName,
                style: AppTextStyles.titleMedium.copyWith(fontWeight: FontWeight.bold, fontSize: 16),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 2),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Expanded(
                    child: Text(
                      v.subSpecsLine,
                      style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary, fontSize: 11),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text.rich(
                    TextSpan(
                      children: [
                        TextSpan(
                          text: '\$${v.hourlyRate?.toStringAsFixed(2) ?? '22.99'}',
                          style: AppTextStyles.titleMedium.copyWith(fontWeight: FontWeight.w900, fontSize: 16),
                        ),
                        TextSpan(
                          text: ' / hour',
                          style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary, fontSize: 11),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    ).animate().fadeIn(duration: 300.ms).slideY(begin: 0.04);
  }
}
