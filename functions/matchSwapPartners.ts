import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Intelligent matching algorithm for vehicle swap partners
 * Considers vehicle preferences, location, user ratings, and value proximity
 */

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // Verify user authentication
        const user = await base44.auth.me();
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user's vehicles and wishlist
        const myVehicles = await base44.entities.Vehicle.filter({
            created_by: user.email,
            status: 'active'
        });

        const myWishlist = user.wishlist || [];

        if (myVehicles.length === 0 && myWishlist.length === 0) {
            return Response.json({
                matches: [],
                message: 'Please list a vehicle or add items to your wishlist to get matches'
            });
        }

        // Get all other active vehicles (excluding user's own)
        const allVehicles = await base44.entities.Vehicle.filter({ status: 'active' });
        const otherVehicles = allVehicles.filter(v => v.created_by !== user.email);

        // Get all users for ratings and additional data
        const allUsers = await base44.entities.User.list();
        const usersMap = new Map(allUsers.map(u => [u.email, u]));

        // Calculate matches
        const matches = [];

        for (const myVehicle of myVehicles) {
            for (const theirVehicle of otherVehicles) {
                const owner = usersMap.get(theirVehicle.created_by);
                if (!owner) continue;

                const score = calculateMatchScore(
                    myVehicle,
                    theirVehicle,
                    user,
                    owner,
                    myWishlist,
                    owner.wishlist || []
                );

                if (score.total > 30) { // Minimum threshold
                    matches.push({
                        my_vehicle: {
                            id: myVehicle.id,
                            make: myVehicle.make,
                            model: myVehicle.model,
                            year: myVehicle.year,
                            estimated_value: myVehicle.estimated_value,
                            photos: myVehicle.photos
                        },
                        their_vehicle: {
                            id: theirVehicle.id,
                            make: theirVehicle.make,
                            model: theirVehicle.model,
                            year: theirVehicle.year,
                            estimated_value: theirVehicle.estimated_value,
                            photos: theirVehicle.photos,
                            owner_email: theirVehicle.created_by,
                            owner_name: owner.full_name,
                            owner_rating: owner.trading_stats?.rating || 5.0,
                            owner_reviews_count: owner.trading_stats?.reviews_count || 0
                        },
                        match_score: score.total,
                        match_reasons: score.reasons,
                        compatibility_breakdown: score.breakdown
                    });
                }
            }
        }

        // Sort by match score (highest first)
        matches.sort((a, b) => b.match_score - a.match_score);

        // Return top matches
        return Response.json({
            matches: matches.slice(0, 50), // Limit to top 50
            total_matches: matches.length,
            user_location: user.location
        });

    } catch (error) {
        console.error('Match algorithm error:', error);
        return Response.json({ 
            error: 'Failed to calculate matches',
            details: error.message 
        }, { status: 500 });
    }
});

/**
 * Calculate match score between two vehicles and their owners
 */
function calculateMatchScore(myVehicle, theirVehicle, me, them, myWishlist, theirWishlist) {
    const breakdown = {};
    const reasons = [];
    let total = 0;

    // 1. WISHLIST MATCH (50 points max)
    const myWishlistScore = checkWishlistMatch(theirVehicle, myWishlist);
    const theirWishlistScore = checkWishlistMatch(myVehicle, theirWishlist);
    
    if (myWishlistScore > 0) {
        breakdown.my_wishlist_match = myWishlistScore;
        total += myWishlistScore;
        reasons.push(`Their ${theirVehicle.make} ${theirVehicle.model} matches your wishlist`);
    }
    
    if (theirWishlistScore > 0) {
        breakdown.their_wishlist_match = theirWishlistScore;
        total += theirWishlistScore;
        reasons.push(`Your ${myVehicle.make} ${myVehicle.model} matches their wishlist`);
    }

    // 2. VALUE PROXIMITY (20 points max)
    const valueScore = calculateValueProximity(
        myVehicle.estimated_value || 0,
        theirVehicle.estimated_value || 0
    );
    if (valueScore > 0) {
        breakdown.value_proximity = valueScore;
        total += valueScore;
        if (valueScore >= 15) {
            reasons.push('Very similar vehicle values');
        } else if (valueScore >= 10) {
            reasons.push('Similar vehicle values');
        }
    }

    // 3. LOCATION PROXIMITY (15 points max)
    const locationScore = calculateLocationProximity(me.location, them.location);
    if (locationScore > 0) {
        breakdown.location_proximity = locationScore;
        total += locationScore;
        if (locationScore >= 12) {
            reasons.push('Owner is nearby');
        } else if (locationScore >= 8) {
            reasons.push('Owner is in the same state');
        }
    }

    // 4. USER RATING (10 points max)
    const ratingScore = calculateRatingScore(them.trading_stats);
    if (ratingScore > 0) {
        breakdown.user_rating = ratingScore;
        total += ratingScore;
        if (ratingScore >= 9) {
            reasons.push('Highly rated user');
        }
    }

    // 5. VEHICLE CONDITION (5 points max)
    const conditionScore = calculateConditionScore(myVehicle, theirVehicle);
    if (conditionScore > 0) {
        breakdown.condition_match = conditionScore;
        total += conditionScore;
    }

    // 6. VEHICLE TYPE PREFERENCE (10 points)
    const typeScore = calculateTypePreference(myVehicle, theirVehicle, myWishlist);
    if (typeScore > 0) {
        breakdown.type_preference = typeScore;
        total += typeScore;
        if (typeScore >= 8) {
            reasons.push('Matches your preferred vehicle type');
        }
    }

    // 7. COMPLETENESS BONUS (10 points)
    const completenessScore = calculateCompletenessBonus(theirVehicle);
    if (completenessScore > 0) {
        breakdown.listing_completeness = completenessScore;
        total += completenessScore;
        if (completenessScore >= 8) {
            reasons.push('Detailed listing with photos');
        }
    }

    return {
        total: Math.round(total),
        breakdown,
        reasons
    };
}

/**
 * Check if vehicle matches wishlist criteria
 */
function checkWishlistMatch(vehicle, wishlist) {
    let bestScore = 0;

    for (const item of wishlist) {
        let score = 0;

        // Exact make match
        if (item.make && vehicle.make.toLowerCase() === item.make.toLowerCase()) {
            score += 25;

            // Model match (if specified)
            if (item.model && vehicle.model.toLowerCase().includes(item.model.toLowerCase())) {
                score += 15;
            }
        }

        // Year range match
        if (item.min_year && item.max_year) {
            if (vehicle.year >= item.min_year && vehicle.year <= item.max_year) {
                score += 10;
            }
        } else if (item.min_year && vehicle.year >= item.min_year) {
            score += 5;
        }

        // Mileage match
        if (item.max_mileage && vehicle.mileage <= item.max_mileage) {
            score += 5;
        }

        // Budget match
        if (item.max_budget && vehicle.estimated_value <= item.max_budget) {
            score += 5;
        }

        // Priority multiplier
        if (item.priority === 'high') {
            score *= 1.5;
        } else if (item.priority === 'medium') {
            score *= 1.2;
        }

        bestScore = Math.max(bestScore, score);
    }

    return Math.min(bestScore, 50); // Cap at 50 points
}

/**
 * Calculate value proximity score
 */
function calculateValueProximity(value1, value2) {
    if (!value1 || !value2) return 0;

    const difference = Math.abs(value1 - value2);
    const average = (value1 + value2) / 2;
    const percentageDiff = (difference / average) * 100;

    if (percentageDiff <= 5) return 20; // Within 5%
    if (percentageDiff <= 10) return 16; // Within 10%
    if (percentageDiff <= 15) return 12; // Within 15%
    if (percentageDiff <= 20) return 8;  // Within 20%
    if (percentageDiff <= 30) return 4;  // Within 30%
    
    return 0;
}

/**
 * Calculate location proximity score
 */
function calculateLocationProximity(loc1, loc2) {
    if (!loc1 || !loc2) return 0;

    // Same city
    if (loc1.city && loc2.city && 
        loc1.city.toLowerCase() === loc2.city.toLowerCase() &&
        loc1.state && loc2.state &&
        loc1.state.toLowerCase() === loc2.state.toLowerCase()) {
        return 15;
    }

    // Same state
    if (loc1.state && loc2.state && 
        loc1.state.toLowerCase() === loc2.state.toLowerCase()) {
        return 10;
    }

    // Adjacent states (basic proximity check using state abbreviations)
    if (loc1.state && loc2.state) {
        const adjacentStates = getAdjacentStates(loc1.state);
        if (adjacentStates.includes(loc2.state.toUpperCase())) {
            return 6;
        }
    }

    return 0;
}

/**
 * Calculate user rating score
 */
function calculateRatingScore(tradingStats) {
    if (!tradingStats || !tradingStats.rating) return 8; // Default good score for new users

    const rating = tradingStats.rating;
    const reviewCount = tradingStats.reviews_count || 0;

    let score = 0;

    // Rating component
    if (rating >= 4.8) score += 6;
    else if (rating >= 4.5) score += 5;
    else if (rating >= 4.0) score += 4;
    else if (rating >= 3.5) score += 2;
    else score += 0;

    // Review count component (credibility)
    if (reviewCount >= 10) score += 4;
    else if (reviewCount >= 5) score += 3;
    else if (reviewCount >= 2) score += 2;
    else if (reviewCount >= 1) score += 1;

    return Math.min(score, 10);
}

/**
 * Calculate condition score
 */
function calculateConditionScore(vehicle1, vehicle2) {
    const conditions = ['excellent', 'very_good', 'good', 'fair'];
    const idx1 = conditions.indexOf(vehicle1.condition);
    const idx2 = conditions.indexOf(vehicle2.condition);

    if (idx1 === -1 || idx2 === -1) return 2; // Default

    const difference = Math.abs(idx1 - idx2);

    if (difference === 0) return 5; // Same condition
    if (difference === 1) return 3; // One level apart
    if (difference === 2) return 1; // Two levels apart
    
    return 0;
}

/**
 * Calculate type preference score
 */
function calculateTypePreference(myVehicle, theirVehicle, myWishlist) {
    let score = 0;

    // Check if their vehicle type matches any in wishlist
    for (const item of myWishlist) {
        if (item.body_types && item.body_types.includes(theirVehicle.body_type)) {
            score += 10;
            break;
        }
    }

    // Check transmission preference
    for (const item of myWishlist) {
        if (item.transmission && item.transmission !== 'any' &&
            item.transmission === theirVehicle.transmission) {
            score += 2;
            break;
        }
    }

    // Check fuel type preference
    for (const item of myWishlist) {
        if (item.fuel_type && item.fuel_type !== 'any' &&
            item.fuel_type === theirVehicle.fuel_type) {
            score += 2;
            break;
        }
    }

    return Math.min(score, 10);
}

/**
 * Calculate listing completeness bonus
 */
function calculateCompletenessBonus(vehicle) {
    let score = 0;

    // Has description
    if (vehicle.description && vehicle.description.length > 50) score += 2;

    // Has photos
    const totalPhotos = Object.values(vehicle.photos || {}).flat().length;
    if (totalPhotos >= 10) score += 4;
    else if (totalPhotos >= 5) score += 3;
    else if (totalPhotos >= 3) score += 2;
    else if (totalPhotos >= 1) score += 1;

    // Has Carfax
    if (vehicle.carfax_verified) score += 3;

    // Has estimated value
    if (vehicle.estimated_value && vehicle.estimated_value > 0) score += 1;

    return Math.min(score, 10);
}

/**
 * Get adjacent states (simplified)
 */
function getAdjacentStates(state) {
    const adjacency = {
        'CA': ['OR', 'NV', 'AZ'],
        'NY': ['PA', 'NJ', 'CT', 'MA', 'VT'],
        'TX': ['LA', 'AR', 'OK', 'NM'],
        'FL': ['GA', 'AL'],
        'IL': ['WI', 'IN', 'KY', 'MO', 'IA'],
        'PA': ['NY', 'NJ', 'DE', 'MD', 'WV', 'OH'],
        'OH': ['PA', 'WV', 'KY', 'IN', 'MI'],
        'MI': ['OH', 'IN', 'WI'],
        'GA': ['FL', 'AL', 'TN', 'NC', 'SC'],
        'NC': ['SC', 'GA', 'TN', 'VA'],
        'NJ': ['NY', 'PA', 'DE'],
        'VA': ['MD', 'WV', 'KY', 'TN', 'NC'],
        'WA': ['OR', 'ID'],
        'MA': ['NH', 'VT', 'NY', 'CT', 'RI'],
        'AZ': ['CA', 'NV', 'UT', 'NM'],
        'IN': ['IL', 'KY', 'OH', 'MI'],
        'TN': ['KY', 'VA', 'NC', 'GA', 'AL', 'MS', 'AR', 'MO'],
        'MO': ['IA', 'IL', 'KY', 'TN', 'AR', 'OK', 'KS', 'NE'],
        'MD': ['PA', 'DE', 'VA', 'WV'],
        'WI': ['MN', 'IA', 'IL', 'MI'],
        'MN': ['WI', 'IA', 'SD', 'ND'],
        'CO': ['WY', 'NE', 'KS', 'OK', 'NM', 'AZ', 'UT'],
        'AL': ['FL', 'GA', 'TN', 'MS'],
        'SC': ['NC', 'GA'],
        'LA': ['TX', 'AR', 'MS'],
        'KY': ['IL', 'IN', 'OH', 'WV', 'VA', 'TN', 'MO'],
        'OR': ['WA', 'ID', 'NV', 'CA'],
        'OK': ['TX', 'AR', 'MO', 'KS', 'CO', 'NM'],
        'CT': ['MA', 'RI', 'NY'],
        'IA': ['MN', 'WI', 'IL', 'MO', 'NE', 'SD'],
        'MS': ['TN', 'AL', 'LA', 'AR'],
        'AR': ['MO', 'TN', 'MS', 'LA', 'TX', 'OK'],
        'KS': ['NE', 'MO', 'OK', 'CO'],
        'UT': ['ID', 'WY', 'CO', 'NM', 'AZ', 'NV'],
        'NV': ['OR', 'ID', 'UT', 'AZ', 'CA'],
        'NM': ['CO', 'OK', 'TX', 'AZ', 'UT'],
        'WV': ['PA', 'MD', 'VA', 'KY', 'OH'],
        'NE': ['SD', 'IA', 'MO', 'KS', 'CO', 'WY'],
        'ID': ['MT', 'WY', 'UT', 'NV', 'OR', 'WA'],
        'ME': ['NH'],
        'NH': ['ME', 'MA', 'VT'],
        'HI': [],
        'RI': ['MA', 'CT'],
        'MT': ['ID', 'WY', 'SD', 'ND'],
        'DE': ['PA', 'NJ', 'MD'],
        'SD': ['ND', 'MN', 'IA', 'NE', 'WY', 'MT'],
        'ND': ['MT', 'SD', 'MN'],
        'AK': [],
        'VT': ['NH', 'MA', 'NY'],
        'WY': ['MT', 'SD', 'NE', 'CO', 'UT', 'ID']
    };

    return adjacency[state.toUpperCase()] || [];
}