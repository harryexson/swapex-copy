/// SWAPEX Data Models — Vehicle
class Vehicle {
  final String id;
  final String createdBy;
  final String make;
  final String model;
  final int? year;
  final int? mileage;
  final String? color;
  final String? vin;
  final String? bodyType;
  final String? fuelType;
  final String? transmission;
  final String? drivetrain;
  final String? condition;
  final String? description;
  final double? estimatedValue;
  final double? hourlyRate;
  final String? horsepower;
  final String? trim;
  final double? rating;
  final int? reviewCount;
  final int? distanceMeters;
  final int? walkingMinutes;
  final bool isFavorite;
  final String status; // 'active', 'inactive', 'pending', 'swapped'
  final bool carfaxVerified;
  final String? carfaxReportUrl;
  final VehiclePhotos? photos;
  final VehicleVideos? videos;
  final VehicleLocation? location;
  final DateTime? createdDate;

  const Vehicle({
    required this.id,
    required this.createdBy,
    required this.make,
    required this.model,
    this.year,
    this.mileage,
    this.color,
    this.vin,
    this.bodyType,
    this.fuelType,
    this.transmission,
    this.drivetrain,
    this.condition,
    this.description,
    this.estimatedValue,
    this.hourlyRate,
    this.horsepower,
    this.trim,
    this.rating = 4.8,
    this.reviewCount = 120,
    this.distanceMeters = 150,
    this.walkingMinutes = 5,
    this.isFavorite = false,
    this.status = 'active',
    this.carfaxVerified = true,
    this.carfaxReportUrl,
    this.photos,
    this.videos,
    this.location,
    this.createdDate,
  });

  factory Vehicle.fromMap(Map<String, dynamic> map, String id) {
    return Vehicle(
      id: id,
      createdBy: map['created_by'] ?? '',
      make: map['make'] ?? '',
      model: map['model'] ?? '',
      year: map['year'] as int?,
      mileage: map['mileage'] as int?,
      color: map['color'] as String?,
      vin: map['vin'] as String?,
      bodyType: map['body_type'] as String?,
      fuelType: map['fuel_type'] as String?,
      transmission: map['transmission'] as String?,
      drivetrain: map['drivetrain'] as String?,
      condition: map['condition'] as String?,
      description: map['description'] as String?,
      estimatedValue: (map['estimated_value'] as num?)?.toDouble(),
      hourlyRate: (map['hourly_rate'] as num?)?.toDouble(),
      horsepower: map['horsepower'] as String?,
      trim: map['trim'] as String?,
      rating: (map['rating'] as num?)?.toDouble() ?? 4.8,
      reviewCount: map['review_count'] as int? ?? 120,
      distanceMeters: map['distance_meters'] as int? ?? 150,
      walkingMinutes: map['walking_minutes'] as int? ?? 5,
      isFavorite: map['is_favorite'] ?? false,
      status: map['status'] ?? 'active',
      carfaxVerified: map['carfax_verified'] ?? true,
      carfaxReportUrl: map['carfax_report_url'] as String?,
      photos: map['photos'] != null
          ? VehiclePhotos.fromMap(map['photos'] as Map<String, dynamic>)
          : null,
      videos: map['videos'] != null
          ? VehicleVideos.fromMap(map['videos'] as Map<String, dynamic>)
          : null,
      location: map['location'] != null
          ? VehicleLocation.fromMap(map['location'] as Map<String, dynamic>)
          : null,
      createdDate: map['created_date'] != null
          ? DateTime.tryParse(map['created_date'].toString())
          : null,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'created_by': createdBy,
      'make': make,
      'model': model,
      'year': year,
      'mileage': mileage,
      'color': color,
      'vin': vin,
      'body_type': bodyType,
      'fuel_type': fuelType,
      'transmission': transmission,
      'drivetrain': drivetrain,
      'condition': condition,
      'description': description,
      'estimated_value': estimatedValue,
      'hourly_rate': hourlyRate,
      'horsepower': horsepower,
      'trim': trim,
      'rating': rating,
      'review_count': reviewCount,
      'distance_meters': distanceMeters,
      'walking_minutes': walkingMinutes,
      'is_favorite': isFavorite,
      'status': status,
      'carfax_verified': carfaxVerified,
      'carfax_report_url': carfaxReportUrl,
      'photos': photos?.toMap(),
      'videos': videos?.toMap(),
      'location': location?.toMap(),
      'created_date': createdDate?.toIso8601String(),
    };
  }

  String get displayName => '$make $model';
  String get fullDisplayName => '$year $make $model';

  String get subSpecsLine {
    if (trim != null && trim!.isNotEmpty) {
      final hpText = horsepower != null ? ' ($horsepower, ${drivetrain ?? 'AWD'})' : '';
      return '$trim$hpText';
    }
    return '${year ?? ''} • ${bodyType ?? 'Vehicle'} • ${drivetrain ?? 'AWD'}';
  }

  String get primaryPhotoUrl {
    if (photos?.exteriorFront != null && photos!.exteriorFront!.isNotEmpty) {
      return photos!.exteriorFront!.first;
    }
    return 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=800&auto=format&fit=crop&q=80';
  }

  String get locationDisplay {
    if (location?.city != null && location?.state != null) {
      return '${location!.city}, ${location!.state}';
    }
    return 'San Francisco, US';
  }

  // ─── Studio Cars Matching Inspiration Designs ────────────
  static List<Vehicle> get sampleInspirationVehicles => [
        const Vehicle(
          id: 'v_audi_a4',
          createdBy: 'owner@swapex.com',
          make: 'Audi',
          model: 'A4',
          year: 2023,
          mileage: 14200,
          color: 'Blue',
          bodyType: 'sedan',
          fuelType: 'gasoline',
          transmission: 'automatic',
          drivetrain: 'Quattro',
          horsepower: '249 hp',
          trim: '2.0 TFSI Sport',
          hourlyRate: 24.59,
          estimatedValue: 43500,
          rating: 4.7,
          reviewCount: 109,
          distanceMeters: 120,
          walkingMinutes: 4,
          carfaxVerified: true,
          photos: VehiclePhotos(exteriorFront: [
            'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=900&auto=format&fit=crop&q=80'
          ]),
          location: VehicleLocation(city: 'San Francisco', state: 'US'),
        ),
        const Vehicle(
          id: 'v_opel_insignia',
          createdBy: 'dealer@swapex.com',
          make: 'Opel',
          model: 'Insignia',
          year: 2023,
          mileage: 18500,
          color: 'White',
          bodyType: 'sedan',
          fuelType: 'gasoline',
          transmission: 'automatic',
          drivetrain: 'AWD',
          horsepower: '230 hp',
          trim: '2.0 Turbo Grand Sport',
          hourlyRate: 19.99,
          estimatedValue: 32000,
          rating: 4.0,
          reviewCount: 87,
          distanceMeters: 250,
          walkingMinutes: 8,
          carfaxVerified: true,
          photos: VehiclePhotos(exteriorFront: [
            'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&auto=format&fit=crop&q=80'
          ]),
          location: VehicleLocation(city: 'San Francisco', state: 'US'),
        ),
        const Vehicle(
          id: 'v_mazda_6',
          createdBy: 'sarah@swapex.com',
          make: 'Mazda',
          model: '6',
          year: 2023,
          mileage: 11000,
          color: 'Soul Red',
          bodyType: 'sedan',
          fuelType: 'gasoline',
          transmission: 'automatic',
          drivetrain: 'AWD',
          horsepower: '250 hp',
          trim: '2.5 Turbo Premium',
          hourlyRate: 22.99,
          estimatedValue: 34900,
          rating: 5.0,
          reviewCount: 766,
          distanceMeters: 90,
          walkingMinutes: 3,
          isFavorite: true,
          carfaxVerified: true,
          photos: VehiclePhotos(exteriorFront: [
            'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=900&auto=format&fit=crop&q=80'
          ]),
          location: VehicleLocation(city: 'San Francisco', state: 'US'),
        ),
        const Vehicle(
          id: 'v_cadillac_escalade',
          createdBy: 'vip@swapex.com',
          make: 'Cadillac',
          model: 'Escalade',
          year: 2024,
          mileage: 8200,
          color: 'Black',
          bodyType: 'suv',
          fuelType: 'gasoline',
          transmission: 'automatic',
          drivetrain: '4WD',
          horsepower: '420 hp',
          trim: '6.2L V8 Platinum',
          hourlyRate: 24.00,
          estimatedValue: 98500,
          rating: 4.6,
          reviewCount: 64,
          distanceMeters: 320,
          walkingMinutes: 10,
          carfaxVerified: true,
          photos: VehiclePhotos(exteriorFront: [
            'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=900&auto=format&fit=crop&q=80'
          ]),
          location: VehicleLocation(city: 'San Francisco', state: 'US'),
        ),
        const Vehicle(
          id: 'v_tesla_model_s',
          createdBy: 'alex@swapex.com',
          make: 'Tesla',
          model: 'Model S',
          year: 2024,
          mileage: 6400,
          color: 'Pearl White',
          bodyType: 'sedan',
          fuelType: 'electric',
          transmission: 'automatic',
          drivetrain: 'AWD',
          horsepower: '670 hp',
          trim: 'Long Range Dual Motor',
          hourlyRate: 45.00,
          estimatedValue: 74900,
          rating: 4.1,
          reviewCount: 298,
          distanceMeters: 200,
          walkingMinutes: 6,
          carfaxVerified: true,
          photos: VehiclePhotos(exteriorFront: [
            'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=900&auto=format&fit=crop&q=80'
          ]),
          location: VehicleLocation(city: 'San Francisco', state: 'US'),
        ),
        const Vehicle(
          id: 'v_mazda_3_hatch',
          createdBy: 'mike@swapex.com',
          make: 'Mazda',
          model: '3 Hatchback',
          year: 2023,
          mileage: 15400,
          color: 'Deep Crystal Blue',
          bodyType: 'hatchback',
          fuelType: 'gasoline',
          transmission: 'automatic',
          drivetrain: 'FWD',
          horsepower: '186 hp',
          trim: '2.5 Skyactiv-G Select',
          hourlyRate: 21.99,
          estimatedValue: 26800,
          rating: 5.0,
          reviewCount: 987,
          distanceMeters: 150,
          walkingMinutes: 5,
          isFavorite: true,
          carfaxVerified: true,
          photos: VehiclePhotos(exteriorFront: [
            'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=900&auto=format&fit=crop&q=80'
          ]),
          location: VehicleLocation(city: 'San Francisco', state: 'US'),
        ),
        const Vehicle(
          id: 'v_vw_golf_gti',
          createdBy: 'chris@swapex.com',
          make: 'VW',
          model: 'Golf GTI',
          year: 2024,
          mileage: 7200,
          color: 'Deep Black',
          bodyType: 'hatchback',
          fuelType: 'gasoline',
          transmission: 'automatic',
          drivetrain: 'FWD',
          horsepower: '241 hp',
          trim: '2.0 TSI Autobahn',
          hourlyRate: 20.00,
          estimatedValue: 38500,
          rating: 4.9,
          reviewCount: 189,
          distanceMeters: 450,
          walkingMinutes: 15,
          carfaxVerified: true,
          photos: VehiclePhotos(exteriorFront: [
            'https://images.unsplash.com/photo-1563720223185-11003d516935?w=900&auto=format&fit=crop&q=80'
          ]),
          location: VehicleLocation(city: 'San Francisco', state: 'US'),
        ),
      ];
}

class VehiclePhotos {
  final List<String>? exteriorFront;
  final List<String>? exteriorSides;
  final List<String>? exteriorRear;
  final List<String>? interiorFront;
  final List<String>? interiorRear;
  final List<String>? engine;

  const VehiclePhotos({
    this.exteriorFront,
    this.exteriorSides,
    this.exteriorRear,
    this.interiorFront,
    this.interiorRear,
    this.engine,
  });

  factory VehiclePhotos.fromMap(Map<String, dynamic> map) {
    return VehiclePhotos(
      exteriorFront: _toStringList(map['exterior_front']),
      exteriorSides: _toStringList(map['exterior_sides']),
      exteriorRear: _toStringList(map['exterior_rear']),
      interiorFront: _toStringList(map['interior_front']),
      interiorRear: _toStringList(map['interior_rear']),
      engine: _toStringList(map['engine']),
    );
  }

  Map<String, dynamic> toMap() => {
        'exterior_front': exteriorFront,
        'exterior_sides': exteriorSides,
        'exterior_rear': exteriorRear,
        'interior_front': interiorFront,
        'interior_rear': interiorRear,
        'engine': engine,
      };

  List<String> get allPhotos => [
        ...?exteriorFront,
        ...?exteriorSides,
        ...?exteriorRear,
        ...?interiorFront,
        ...?interiorRear,
        ...?engine,
      ];

  static List<String>? _toStringList(dynamic value) {
    if (value is List) return value.cast<String>();
    return null;
  }
}

class VehicleVideos {
  final String? promotionalVideo;
  final String? fullWalkthrough;
  final String? interiorVideo;
  final String? testDrive;

  const VehicleVideos({
    this.promotionalVideo,
    this.fullWalkthrough,
    this.interiorVideo,
    this.testDrive,
  });

  factory VehicleVideos.fromMap(Map<String, dynamic> map) {
    return VehicleVideos(
      promotionalVideo: map['promotional_video'] as String?,
      fullWalkthrough: map['full_walkthrough'] as String?,
      interiorVideo: map['interior_video'] as String?,
      testDrive: map['test_drive'] as String?,
    );
  }

  Map<String, dynamic> toMap() => {
        'promotional_video': promotionalVideo,
        'full_walkthrough': fullWalkthrough,
        'interior_video': interiorVideo,
        'test_drive': testDrive,
      };
}

class VehicleLocation {
  final String? city;
  final String? state;
  final String? zip;
  final double? latitude;
  final double? longitude;

  const VehicleLocation({this.city, this.state, this.zip, this.latitude, this.longitude});

  factory VehicleLocation.fromMap(Map<String, dynamic> map) {
    return VehicleLocation(
      city: map['city'] as String?,
      state: map['state'] as String?,
      zip: map['zip'] as String?,
      latitude: (map['latitude'] as num?)?.toDouble(),
      longitude: (map['longitude'] as num?)?.toDouble(),
    );
  }

  Map<String, dynamic> toMap() => {
        'city': city,
        'state': state,
        'zip': zip,
        'latitude': latitude,
        'longitude': longitude,
      };
}
