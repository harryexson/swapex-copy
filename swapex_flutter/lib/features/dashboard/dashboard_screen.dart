import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/responsive.dart';
import '../../core/services/auth_service.dart';
import '../../core/providers/app_providers.dart';
import '../../core/widgets/sort_filter_sheet.dart';
import 'widgets/match_suggestions_widget.dart';

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  final String _currentLocation = 'United States';
  String _selectedCategory = 'all'; // all, saved
  String _selectedBrandChip = 'All';
  final TextEditingController _searchController = TextEditingController();

  final List<String> _brandChips = ['All', 'BMW', 'Mercedes', 'Tesla', 'Porsche', 'Audi', 'Hyundai', 'Nissan'];

  // Hero Showcase Vehicles (Screen 1 style)
  final List<Map<String, dynamic>> _heroVehicles = [
    {
      'id': 'hero-1',
      'make': 'Mazda',
      'model': 'Sports Coupe',
      'category': 'Sports Coupe',
      'rating': 4.9,
      'trips': 122,
      'seats': '2 Seats',
      'transmission': 'Automatics',
      'price': 170000.0,
      'image': 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900&auto=format&fit=crop&q=80',
    },
    {
      'id': 'hero-2',
      'make': 'BMW',
      'model': 'M4 Competition',
      'category': 'Isolated Sports',
      'rating': 4.8,
      'trips': 86,
      'seats': '2 Seats',
      'transmission': 'Automatics',
      'price': 165000.0,
      'image': 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&auto=format&fit=crop&q=80',
    },
  ];

  // Wishlist Showcase Vehicles (Screen 2 style)
  final List<Map<String, dynamic>> _wishlistVehicles = [
    {
      'id': 'wish-1',
      'title': 'BMW 5 Series 2026',
      'isNew': true,
      'rating': 4.9,
      'trips': 0,
      'location': 'Allentown, New Mexico 31134',
      'price': 200000.0,
      'image': 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80',
    },
    {
      'id': 'wish-2',
      'title': 'Benz 530i Sedan',
      'isNew': false,
      'rating': 4.8,
      'trips': 393,
      'location': 'San Jose, California 95112',
      'price': 150000.0,
      'image': 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&auto=format&fit=crop&q=80',
    },
  ];

  // Popular Showcase Cars (Watermark style)
  final List<Map<String, dynamic>> _popularShowcaseCars = [
    {
      'id': 'pop-1',
      'brandWatermark': 'PORSCHE',
      'make': 'Porsche',
      'model': '911 Turbo S',
      'trim': 'Turbo S - 2021',
      'availability': '2 Unit available',
      'bgColor': const Color(0xFFEEF5FF),
      'borderColor': const Color(0xFFD6E6FF),
      'watermarkColor': const Color(0xFFDCE8FC),
      'image': 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=900&auto=format&fit=crop&q=80',
      'sellerName': 'Leslie Alexander',
      'sellerBadge': 'Verified User',
      'rate': '\$950/day',
      'swapValue': '\$185,000',
    },
    {
      'id': 'pop-2',
      'brandWatermark': 'NISSAN',
      'make': 'Nissan',
      'model': 'GT-R 2023',
      'trim': 'Nismo 3.8 V6',
      'availability': 'Arriving Soon',
      'bgColor': const Color(0xFFF1F5F9),
      'borderColor': const Color(0xFFDFE5EE),
      'watermarkColor': const Color(0xFFD8E0EB),
      'image': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&auto=format&fit=crop&q=80',
      'sellerName': 'Rebel Automotive',
      'sellerBadge': 'Authorised Dealer',
      'rate': '\$1260/day',
      'swapValue': '\$135,000',
    },
    {
      'id': 'pop-3',
      'brandWatermark': 'CHEVROLET',
      'make': 'Chevrolet',
      'model': 'C8 Corvette',
      'trim': 'Corvette Stingray',
      'availability': 'Reserved',
      'bgColor': const Color(0xFFFFF1F2),
      'borderColor': const Color(0xFFFFD6DB),
      'watermarkColor': const Color(0xFFFCD6DC),
      'image': 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&auto=format&fit=crop&q=80',
      'sellerName': 'RentCar Apex',
      'sellerBadge': 'Authorised Dealer',
      'rate': '\$800/day',
      'swapValue': '\$88,000',
    },
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _openSortFilterModal() {
    SortFilterSheet.show(
      context,
      selectedBrand: _selectedBrandChip,
      priceRange: const RangeValues(80, 200),
      onApply: (filters) {
        setState(() {
          _selectedBrandChip = filters['brand'] ?? 'All';
        });
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final userAsync = ref.watch(currentUserProvider);
    final unread = ref.watch(unreadCountProvider);

    return userAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, stack) => const Center(child: Text('Error loading user profile')),
      data: (appUser) {
        final fullName = appUser?.fullName.isNotEmpty == true ? appUser!.fullName : 'Donna Freeman';
        final unreadCount = unread.valueOrNull ?? 0;

        return Scaffold(
          backgroundColor: const Color(0xFFF4F5F7),
          body: SingleChildScrollView(
            padding: const EdgeInsets.only(bottom: 100),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                
                // ─── 1. TOP PROFILE BAR (Screen 1 Inspiration Style) ───
                Container(
                  color: Colors.white,
                  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
                  child: SafeArea(
                    bottom: false,
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        // User Avatar + Name + Location
                        Row(
                          children: [
                            const CircleAvatar(
                              radius: 22,
                              backgroundColor: Color(0xFF0F172A),
                              backgroundImage: NetworkImage(
                                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
                              ),
                            ),
                            const SizedBox(width: 12),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  fullName,
                                  style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w900, color: Color(0xFF0F172A)),
                                ),
                                Row(
                                  children: [
                                    const Icon(Icons.location_on_outlined, size: 12, color: Color(0xFF94A3B8)),
                                    const SizedBox(width: 2),
                                    Text(
                                      _currentLocation,
                                      style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8), fontWeight: FontWeight.w600),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ],
                        ),

                        // Wishlist & Notification Circular Icon Buttons
                        Row(
                          children: [
                            GestureDetector(
                              onTap: () => setState(() => _selectedCategory = _selectedCategory == 'saved' ? 'all' : 'saved'),
                              child: Container(
                                width: 40,
                                height: 40,
                                decoration: BoxDecoration(
                                  color: _selectedCategory == 'saved' ? const Color(0xFFFFF1F2) : const Color(0xFFF8FAFC),
                                  shape: BoxShape.circle,
                                  border: Border.all(color: const Color(0xFFE2E8F0)),
                                ),
                                child: Icon(
                                  _selectedCategory == 'saved' ? Icons.favorite : Icons.favorite_border_rounded,
                                  size: 18,
                                  color: _selectedCategory == 'saved' ? Colors.red : const Color(0xFF475569),
                                ),
                              ),
                            ),
                            const SizedBox(width: 8),
                            GestureDetector(
                              onTap: () => context.go('/profile'),
                              child: Container(
                                width: 40,
                                height: 40,
                                decoration: BoxDecoration(
                                  color: const Color(0xFFF8FAFC),
                                  shape: BoxShape.circle,
                                  border: Border.all(color: const Color(0xFFE2E8F0)),
                                ),
                                child: Stack(
                                  alignment: Alignment.center,
                                  children: [
                                    const Icon(Icons.notifications_outlined, size: 18, color: Color(0xFF475569)),
                                    if (unreadCount > 0)
                                      Positioned(
                                        top: 9,
                                        right: 9,
                                        child: Container(
                                          width: 7,
                                          height: 7,
                                          decoration: const BoxDecoration(
                                            color: Color(0xFFEF4444),
                                            shape: BoxShape.circle,
                                          ),
                                        ),
                                      ),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),

                const Divider(height: 1, color: Color(0xFFE2E8F0)),

                Padding(
                  padding: Responsive.pagePadding(context),
                  child: Center(
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 1400),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          
                          // ─── 2. SEARCH PILL & FILTER BUTTON (Screen 1) ───
                          Row(
                            children: [
                              Expanded(
                                child: Container(
                                  height: 48,
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    borderRadius: BorderRadius.circular(24),
                                    border: Border.all(color: const Color(0xFFE2E8F0)),
                                    boxShadow: [
                                      BoxShadow(color: Colors.black.withValues(alpha: 0.02), blurRadius: 10),
                                    ],
                                  ),
                                  child: TextField(
                                    controller: _searchController,
                                    decoration: const InputDecoration(
                                      hintText: 'Search make, model, or category...',
                                      hintStyle: TextStyle(fontSize: 13, color: Color(0xFF94A3B8)),
                                      prefixIcon: Icon(Icons.search, size: 20, color: Color(0xFF94A3B8)),
                                      border: InputBorder.none,
                                      contentPadding: EdgeInsets.symmetric(vertical: 14),
                                    ),
                                  ),
                                ),
                              ),
                              const SizedBox(width: 10),
                              GestureDetector(
                                onTap: _openSortFilterModal,
                                child: Container(
                                  height: 48,
                                  width: 48,
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    borderRadius: BorderRadius.circular(24),
                                    border: Border.all(color: const Color(0xFFE2E8F0)),
                                    boxShadow: [
                                      BoxShadow(color: Colors.black.withValues(alpha: 0.02), blurRadius: 10),
                                    ],
                                  ),
                                  child: const Icon(Icons.tune_rounded, size: 20, color: Color(0xFF0F172A)),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 16),

                          // ─── 3. BRAND FILTER CHIPS BAR (Screen 1) ───
                          SizedBox(
                            height: 38,
                            child: ListView.separated(
                              scrollDirection: Axis.horizontal,
                              itemCount: _brandChips.length,
                              separatorBuilder: (context, index) => const SizedBox(width: 8),
                              itemBuilder: (context, index) {
                                final brand = _brandChips[index];
                                final isSelected = _selectedBrandChip == brand;
                                return GestureDetector(
                                  onTap: () => setState(() => _selectedBrandChip = brand),
                                  child: AnimatedContainer(
                                    duration: const Duration(milliseconds: 200),
                                    padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
                                    decoration: BoxDecoration(
                                      color: isSelected ? const Color(0xFF0F172A) : Colors.white,
                                      borderRadius: BorderRadius.circular(20),
                                      border: Border.all(color: isSelected ? const Color(0xFF0F172A) : const Color(0xFFE2E8F0)),
                                      boxShadow: [
                                        BoxShadow(color: Colors.black.withValues(alpha: 0.02), blurRadius: 6),
                                      ],
                                    ),
                                    child: Center(
                                      child: Text(
                                        brand,
                                        style: TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.bold,
                                          color: isSelected ? Colors.white : const Color(0xFF334155),
                                        ),
                                      ),
                                    ),
                                  ),
                                );
                              },
                            ),
                          ),
                          const SizedBox(height: 28),

                          // ─── 4. HERO VEHICLE CARDS (Screen 1 Inspiration Style) ───
                          const Text(
                            'Featured Luxury Vehicles',
                            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: Color(0xFF0F172A)),
                          ),
                          const SizedBox(height: 14),

                          LayoutBuilder(
                            builder: (context, constraints) {
                              final crossAxisCount = constraints.maxWidth > 850 ? 2 : 1;
                              return GridView.builder(
                                shrinkWrap: true,
                                physics: const NeverScrollableScrollPhysics(),
                                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                                  crossAxisCount: crossAxisCount,
                                  crossAxisSpacing: 18,
                                  mainAxisSpacing: 18,
                                  mainAxisExtent: 380,
                                ),
                                itemCount: _heroVehicles.length,
                                itemBuilder: (context, index) {
                                  final car = _heroVehicles[index];
                                  return Container(
                                    decoration: BoxDecoration(
                                      color: Colors.white,
                                      borderRadius: BorderRadius.circular(32),
                                      border: Border.all(color: const Color(0xFFF1F5F9)),
                                      boxShadow: [
                                        BoxShadow(color: Colors.black.withValues(alpha: 0.04), blurRadius: 20, offset: const Offset(0, 6)),
                                      ],
                                    ),
                                    padding: const EdgeInsets.all(22),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        // Header Row: Category & Rating + Specs
                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Row(
                                                  children: [
                                                    const Icon(Icons.directions_car_outlined, size: 14, color: Color(0xFF3B66FF)),
                                                    const SizedBox(width: 4),
                                                    Text(car['category'] as String, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: Color(0xFF0F172A))),
                                                  ],
                                                ),
                                                const SizedBox(height: 2),
                                                Row(
                                                  children: [
                                                    const Icon(Icons.star, size: 13, color: Color(0xFFFBBF24)),
                                                    const SizedBox(width: 3),
                                                    Text('${car['rating']}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                                                    Text(' (${car['trips']} Trips)', style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8))),
                                                  ],
                                                ),
                                              ],
                                            ),
                                            Column(
                                              crossAxisAlignment: CrossAxisAlignment.end,
                                              children: [
                                                Row(
                                                  children: [
                                                    const Icon(Icons.person_outline, size: 13, color: Color(0xFF94A3B8)),
                                                    const SizedBox(width: 3),
                                                    Text(car['seats'] as String, style: const TextStyle(fontSize: 11, color: Color(0xFF64748B))),
                                                  ],
                                                ),
                                                const SizedBox(height: 2),
                                                Row(
                                                  children: [
                                                    const Icon(Icons.settings_outlined, size: 13, color: Color(0xFF94A3B8)),
                                                    const SizedBox(width: 3),
                                                    Text(car['transmission'] as String, style: const TextStyle(fontSize: 11, color: Color(0xFF64748B))),
                                                  ],
                                                ),
                                              ],
                                            ),
                                          ],
                                        ),
                                        const Spacer(),

                                        // Studio Car Photo
                                        Center(
                                          child: Image.network(
                                            car['image'] as String,
                                            height: 150,
                                            fit: BoxFit.contain,
                                            errorBuilder: (context, error, stackTrace) => const Icon(Icons.directions_car, size: 60, color: Colors.grey),
                                          ),
                                        ),
                                        const Spacer(),

                                        // Footer: Price & Make an Offer CTA
                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Text(
                                              '\$${(car['price'] as double).toInt()}',
                                              style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Color(0xFF0F172A)),
                                            ),
                                            ElevatedButton(
                                              onPressed: () => context.go('/browse'),
                                              style: ElevatedButton.styleFrom(
                                                backgroundColor: const Color(0xFF0F172A),
                                                foregroundColor: Colors.white,
                                                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
                                              ),
                                              child: const Text('Make an Offer 🏎️', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                                            ),
                                          ],
                                        ),
                                      ],
                                    ),
                                  );
                                },
                              );
                            },
                          ),
                          const SizedBox(height: 36),

                          // ─── 5. WISHLIST SECTION (Screen 2 Inspiration Style) ───
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Text('Wishlist & Verified Models', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: Color(0xFF0F172A))),
                              TextButton(
                                onPressed: () => context.go('/browse'),
                                child: const Text('See all', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFF3B66FF))),
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),

                          LayoutBuilder(
                            builder: (context, constraints) {
                              final crossAxisCount = constraints.maxWidth > 850 ? 2 : 1;
                              return GridView.builder(
                                shrinkWrap: true,
                                physics: const NeverScrollableScrollPhysics(),
                                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                                  crossAxisCount: crossAxisCount,
                                  crossAxisSpacing: 16,
                                  mainAxisSpacing: 16,
                                  mainAxisExtent: 260,
                                ),
                                itemCount: _wishlistVehicles.length,
                                itemBuilder: (context, index) {
                                  final car = _wishlistVehicles[index];
                                  return Container(
                                    decoration: BoxDecoration(
                                      color: Colors.white,
                                      borderRadius: BorderRadius.circular(28),
                                      border: Border.all(color: const Color(0xFFF1F5F9)),
                                      boxShadow: [
                                        BoxShadow(color: Colors.black.withValues(alpha: 0.03), blurRadius: 16, offset: const Offset(0, 4)),
                                      ],
                                    ),
                                    padding: const EdgeInsets.all(18),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Container(
                                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                              decoration: BoxDecoration(
                                                color: const Color(0xFF0F172A),
                                                borderRadius: BorderRadius.circular(12),
                                              ),
                                              child: Text(
                                                car['isNew'] == true ? 'NEW' : 'USED',
                                                style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w900, color: Colors.white),
                                              ),
                                            ),
                                            const Icon(Icons.favorite, size: 18, color: Colors.red),
                                          ],
                                        ),
                                        const Spacer(),

                                        Center(
                                          child: Image.network(
                                            car['image'] as String,
                                            height: 95,
                                            fit: BoxFit.contain,
                                            errorBuilder: (context, error, stackTrace) => const Icon(Icons.directions_car, size: 50, color: Colors.grey),
                                          ),
                                        ),
                                        const Spacer(),

                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Text(car['title'] as String, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: Color(0xFF0F172A))),
                                                Row(
                                                  children: [
                                                    const Icon(Icons.star, size: 12, color: Color(0xFFFBBF24)),
                                                    const SizedBox(width: 3),
                                                    Text('${car['rating']} Reviews (${car['trips']} Trips)', style: const TextStyle(fontSize: 10, color: Color(0xFF94A3B8))),
                                                  ],
                                                ),
                                              ],
                                            ),
                                            Text(
                                              '\$${(car['price'] as double).toInt()}',
                                              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: Color(0xFF0F172A)),
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 4),
                                        Row(
                                          children: [
                                            const Icon(Icons.location_on_outlined, size: 12, color: Color(0xFF94A3B8)),
                                            const SizedBox(width: 2),
                                            Text(car['location'] as String, style: const TextStyle(fontSize: 10, color: Color(0xFF94A3B8))),
                                          ],
                                        ),
                                      ],
                                    ),
                                  );
                                },
                              );
                            },
                          ),
                          const SizedBox(height: 36),

                          // ─── 6. POPULAR CARS (WATERMARK TINTED CARDS) ───
                          _buildPopularCarsSection(),
                          const SizedBox(height: 48),

                          // AI Match Suggestions Widget
                          const MatchSuggestionsWidget(),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildPopularCarsSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Row(
              children: [
                Text('🔥', style: TextStyle(fontSize: 18)),
                SizedBox(width: 8),
                Text('Popular Cars', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: Color(0xFF0F172A))),
              ],
            ),
            TextButton(
              onPressed: () => context.go('/browse'),
              child: const Text('See All Collection', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFF3B66FF))),
            ),
          ],
        ),
        const SizedBox(height: 14),
        LayoutBuilder(
          builder: (context, constraints) {
            final crossAxisCount = constraints.maxWidth > 850 ? 3 : constraints.maxWidth > 550 ? 2 : 1;
            return GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: crossAxisCount,
                crossAxisSpacing: 18,
                mainAxisSpacing: 18,
                mainAxisExtent: 280,
              ),
              itemCount: _popularShowcaseCars.length,
              itemBuilder: (context, index) {
                final car = _popularShowcaseCars[index];
                return Container(
                  decoration: BoxDecoration(
                    color: car['bgColor'] as Color,
                    borderRadius: BorderRadius.circular(24),
                    border: Border.all(color: car['borderColor'] as Color),
                    boxShadow: [
                      BoxShadow(color: Colors.black.withValues(alpha: 0.03), blurRadius: 16, offset: const Offset(0, 4)),
                    ],
                  ),
                  padding: const EdgeInsets.all(18),
                  child: Stack(
                    children: [
                      Positioned.fill(
                        child: Align(
                          alignment: Alignment.center,
                          child: Text(
                            car['brandWatermark'] as String,
                            style: TextStyle(
                              fontSize: 38,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 4,
                              color: (car['watermarkColor'] as Color).withValues(alpha: 0.6),
                            ),
                          ),
                        ),
                      ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('${car['make']} ${car['model']}', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: Color(0xFF0F172A))),
                                  Text(car['trim'] as String, style: const TextStyle(fontSize: 11, color: Color(0xFF64748B))),
                                ],
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                decoration: BoxDecoration(
                                  color: Colors.white,
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Text(car['availability'] as String, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                              ),
                            ],
                          ),
                          const Spacer(),
                          Center(
                            child: Image.network(
                              car['image'] as String,
                              height: 110,
                              fit: BoxFit.contain,
                              errorBuilder: (context, error, stackTrace) => const Icon(Icons.directions_car, size: 60, color: Colors.grey),
                            ),
                          ),
                          const Spacer(),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(car['sellerName'] as String, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                                  Text(car['sellerBadge'] as String, style: const TextStyle(fontSize: 10, color: Color(0xFF3B66FF), fontWeight: FontWeight.w600)),
                                ],
                              ),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.end,
                                children: [
                                  Text(car['rate'] as String, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w900, color: Color(0xFF0F172A))),
                                  Text('Swap: ${car['swapValue']}', style: const TextStyle(fontSize: 10, color: Color(0xFF94A3B8), fontWeight: FontWeight.w600)),
                                ],
                              ),
                            ],
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              },
            );
          },
        ),
      ],
    );
  }
}
