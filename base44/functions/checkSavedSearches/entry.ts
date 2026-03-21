import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify service role (admin only endpoint)
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all users with saved searches
    const users = await base44.asServiceRole.entities.User.list();
    let notificationsSent = 0;

    // Get recently added vehicles (last hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const allVehicles = await base44.asServiceRole.entities.Vehicle.list('-created_date', 100);
    const recentVehicles = allVehicles.filter(v => 
      v.created_date >= oneHourAgo && v.status === 'active'
    );

    const allMarketplaceVehicles = await base44.asServiceRole.entities.VehicleForSale.list('-created_date', 100);
    const recentMarketplaceVehicles = allMarketplaceVehicles.filter(v =>
      v.created_date >= oneHourAgo && v.status === 'active'
    );

    if (recentVehicles.length === 0 && recentMarketplaceVehicles.length === 0) {
      return Response.json({ 
        success: true, 
        notifications_sent: 0,
        message: 'No new vehicles to match'
      });
    }

    for (const user of users) {
      if (!user.saved_searches || user.saved_searches.length === 0) continue;

      // Get user's notification preferences
      const prefs = await base44.asServiceRole.entities.NotificationPreference.filter({
        user_email: user.email
      });
      
      const shouldNotify = prefs.length === 0 || 
        (prefs[0].email_notifications && prefs[0].wishlist_match !== false);
      
      if (!shouldNotify) continue;

      // Check each saved search against new vehicles
      for (const search of user.saved_searches) {
        const matches = [];

        // Check exchange vehicles
        for (const vehicle of recentVehicles) {
          if (vehicle.created_by === user.email) continue; // Don't notify about own listings
          
          let isMatch = true;
          
          if (search.make && vehicle.make?.toLowerCase() !== search.make.toLowerCase()) {
            isMatch = false;
          }
          if (search.model && vehicle.model?.toLowerCase() !== search.model.toLowerCase()) {
            isMatch = false;
          }
          if (search.min_year && vehicle.year < search.min_year) {
            isMatch = false;
          }
          if (search.max_year && vehicle.year > search.max_year) {
            isMatch = false;
          }
          if (search.body_type && vehicle.body_type !== search.body_type) {
            isMatch = false;
          }
          if (search.fuel_type && vehicle.fuel_type !== search.fuel_type) {
            isMatch = false;
          }
          if (search.max_mileage && vehicle.mileage > search.max_mileage) {
            isMatch = false;
          }
          if (search.min_price && vehicle.estimated_value < search.min_price) {
            isMatch = false;
          }
          if (search.max_price && vehicle.estimated_value > search.max_price) {
            isMatch = false;
          }

          if (isMatch) {
            matches.push({
              vehicle,
              platform: 'exchange'
            });
          }
        }

        // Check marketplace vehicles
        for (const vehicle of recentMarketplaceVehicles) {
          if (vehicle.created_by === user.email) continue;
          
          let isMatch = true;
          
          if (search.make && vehicle.make?.toLowerCase() !== search.make.toLowerCase()) {
            isMatch = false;
          }
          if (search.model && vehicle.model?.toLowerCase() !== search.model.toLowerCase()) {
            isMatch = false;
          }
          if (search.min_year && vehicle.year < search.min_year) {
            isMatch = false;
          }
          if (search.max_year && vehicle.year > search.max_year) {
            isMatch = false;
          }
          if (search.body_type && vehicle.body_type !== search.body_type) {
            isMatch = false;
          }
          if (search.fuel_type && vehicle.fuel_type !== search.fuel_type) {
            isMatch = false;
          }
          if (search.max_mileage && vehicle.mileage > search.max_mileage) {
            isMatch = false;
          }
          if (search.min_price && vehicle.asking_price < search.min_price) {
            isMatch = false;
          }
          if (search.max_price && vehicle.asking_price > search.max_price) {
            isMatch = false;
          }

          if (isMatch) {
            matches.push({
              vehicle,
              platform: 'marketplace'
            });
          }
        }

        // Send notification for matches
        if (matches.length > 0) {
          const searchName = search.name || 'your saved search';
          const firstMatch = matches[0].vehicle;
          const detailsPage = matches[0].platform === 'exchange' ? 'VehicleDetails' : 'MarketplaceVehicleDetails';
          
          await base44.functions.invoke('sendNotification', {
            user_email: user.email,
            type: 'wishlist_match',
            title: '🎯 New Vehicle Matches Your Search!',
            message: `${matches.length} new vehicle${matches.length > 1 ? 's' : ''} matching "${searchName}" just listed: ${firstMatch.year} ${firstMatch.make} ${firstMatch.model}${matches.length > 1 ? ` and ${matches.length - 1} more` : ''}`,
            link: `/${detailsPage}?id=${firstMatch.id}`,
            related_entity_type: 'vehicle',
            related_entity_id: firstMatch.id
          });

          notificationsSent++;
        }
      }
    }

    return Response.json({ 
      success: true,
      notifications_sent: notificationsSent,
      recent_vehicles_checked: recentVehicles.length + recentMarketplaceVehicles.length
    });

  } catch (error) {
    console.error('Saved search check error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});