import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify service role (admin only endpoint)
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all users with wishlist preferences
    const users = await base44.asServiceRole.entities.User.list();
    let notificationsSent = 0;

    for (const user of users) {
      if (!user.wishlist || user.wishlist.length === 0) continue;

      // Get user's notification preferences
      const prefs = await base44.asServiceRole.entities.NotificationPreference.filter({
        user_email: user.email
      });
      
      const shouldNotify = prefs.length === 0 || 
        (prefs[0].email_notifications && prefs[0].wishlist_match !== false);
      
      if (!shouldNotify) continue;

      // Check each wishlist item for price drops
      for (const wishlistItem of user.wishlist) {
        const vehicle = wishlistItem.vehicle_id;
        const lastKnownPrice = wishlistItem.last_known_price;
        
        if (!vehicle || !lastKnownPrice) continue;

        // Get current vehicle data
        const vehicles = await base44.asServiceRole.entities.Vehicle.filter({ id: vehicle });
        const vehicleData = vehicles[0];
        
        if (!vehicleData) continue;

        const currentPrice = vehicleData.estimated_value;
        
        // Check if price dropped by at least 5%
        if (currentPrice && currentPrice < lastKnownPrice * 0.95) {
          const dropPercent = Math.round(((lastKnownPrice - currentPrice) / lastKnownPrice) * 100);
          
          await base44.functions.invoke('sendNotification', {
            user_email: user.email,
            type: 'wishlist_match',
            title: '🔻 Price Drop Alert!',
            message: `The ${vehicleData.year} ${vehicleData.make} ${vehicleData.model} you're watching has dropped ${dropPercent}% in price (now $${currentPrice.toLocaleString()})`,
            link: `/VehicleDetails?id=${vehicle}`,
            related_entity_type: 'vehicle',
            related_entity_id: vehicle
          });

          notificationsSent++;

          // Update last known price
          const updatedWishlist = user.wishlist.map(item => 
            item.vehicle_id === vehicle 
              ? { ...item, last_known_price: currentPrice }
              : item
          );
          await base44.asServiceRole.entities.User.update(user.id, {
            wishlist: updatedWishlist
          });
        }
      }
    }

    return Response.json({ 
      success: true,
      notifications_sent: notificationsSent
    });

  } catch (error) {
    console.error('Price drop check error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});