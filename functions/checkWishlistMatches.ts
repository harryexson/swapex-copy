import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { vehicle } = await req.json();

    if (!vehicle) {
      return Response.json({ error: 'Vehicle data required' }, { status: 400 });
    }

    // Get all users with wishlists
    const users = await base44.asServiceRole.entities.User.list();
    const matchedUsers = [];

    for (const user of users) {
      if (!user.wishlist || user.wishlist.length === 0) continue;
      if (user.email === vehicle.created_by) continue; // Don't notify the vehicle owner

      for (const wishItem of user.wishlist) {
        let isMatch = true;

        // Check make
        if (wishItem.make && wishItem.make.toLowerCase() !== vehicle.make?.toLowerCase()) {
          isMatch = false;
        }

        // Check model if specified
        if (isMatch && wishItem.model && wishItem.model.toLowerCase() !== vehicle.model?.toLowerCase()) {
          isMatch = false;
        }

        // Check year range
        if (isMatch && wishItem.min_year && vehicle.year < wishItem.min_year) {
          isMatch = false;
        }
        if (isMatch && wishItem.max_year && vehicle.year > wishItem.max_year) {
          isMatch = false;
        }

        // Check max mileage
        if (isMatch && wishItem.max_mileage && vehicle.mileage > wishItem.max_mileage) {
          isMatch = false;
        }

        // Check max budget
        const vehiclePrice = vehicle.estimated_value || vehicle.asking_price;
        if (isMatch && wishItem.max_budget && vehiclePrice > wishItem.max_budget) {
          isMatch = false;
        }

        // Check transmission
        if (isMatch && wishItem.transmission && wishItem.transmission !== 'any' && 
            wishItem.transmission !== vehicle.transmission) {
          isMatch = false;
        }

        if (isMatch) {
          matchedUsers.push({
            email: user.email,
            wishItem: wishItem
          });
          break; // Only notify once per user
        }
      }
    }

    // Send notifications to matched users
    for (const match of matchedUsers) {
      await base44.asServiceRole.functions.invoke('sendNotification', {
        user_email: match.email,
        type: 'wishlist_match',
        title: 'New Vehicle Matches Your Wishlist!',
        message: `A ${vehicle.year} ${vehicle.make} ${vehicle.model} has been listed that matches your wishlist criteria.`,
        link: `${vehicle.asking_price ? '/MarketplaceVehicleDetails' : '/VehicleDetails'}?id=${vehicle.id}`,
        related_entity_type: vehicle.asking_price ? 'VehicleForSale' : 'Vehicle',
        related_entity_id: vehicle.id
      });
    }

    return Response.json({ 
      success: true, 
      matches_found: matchedUsers.length 
    });

  } catch (error) {
    console.error('Wishlist match error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});