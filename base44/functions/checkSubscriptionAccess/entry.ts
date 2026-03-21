import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

// Plan limits configuration
const PLAN_LIMITS = {
  // Exchange plans
  'exchange_basic': { exchange: 1, marketplace: 0 },
  'exchange_plus': { exchange: 2, marketplace: 0 },
  // Marketplace plans
  'marketplace_basic': { exchange: 0, marketplace: 1 },
  'marketplace_plus': { exchange: 0, marketplace: 2 },
  // Bundle plans - new tier structure
  'bundle_1': { exchange: 1, marketplace: 1 },
  'bundle_2': { exchange: 2, marketplace: 2 },
  'bundle_pro': { exchange: 5, marketplace: 5 },
  'bundle_unlimited': { exchange: 999999, marketplace: 999999 },
  // Legacy bundle plans (backward compatibility)
  'bundle_basic': { exchange: 1, marketplace: 1 },
  'bundle_plus': { exchange: 2, marketplace: 2 },
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { platform, action } = await req.json();

    // Get user's active subscriptions
    const subscriptions = await base44.entities.Subscription.filter({
      user_email: user.email,
      status: 'active'
    });

    // Get current vehicle counts
    const exchangeVehicles = await base44.entities.Vehicle.filter({
      created_by: user.email
    });
    const marketplaceVehicles = await base44.entities.VehicleForSale.filter({
      created_by: user.email
    });

    const currentCounts = {
      exchange: exchangeVehicles.filter(v => v.status !== 'inactive' && v.status !== 'swapped').length,
      marketplace: marketplaceVehicles.filter(v => v.status !== 'inactive' && v.status !== 'sold').length
    };

    // Calculate total limits from all active subscriptions
    let totalLimits = { exchange: 0, marketplace: 0 };
    let hasExchangeAccess = false;
    let hasMarketplaceAccess = false;
    let activePlans = [];

    for (const sub of subscriptions) {
      const planLimits = PLAN_LIMITS[sub.plan_id];
      if (planLimits) {
        totalLimits.exchange += planLimits.exchange;
        totalLimits.marketplace += planLimits.marketplace;
        
        if (planLimits.exchange > 0) hasExchangeAccess = true;
        if (planLimits.marketplace > 0) hasMarketplaceAccess = true;
        
        activePlans.push(sub.plan_id);
      }
    }

    // Check trial access
    const now = new Date();
    const exchangeTrialActive = user.membership_status === 'trial' && 
      user.membership_trial_ends && new Date(user.membership_trial_ends) > now;
    const marketplaceTrialActive = user.marketplace_membership_status === 'trial' && 
      user.marketplace_trial_ends && new Date(user.marketplace_trial_ends) > now;

    if (exchangeTrialActive) {
      hasExchangeAccess = true;
      totalLimits.exchange = Math.max(totalLimits.exchange, 1);
    }
    if (marketplaceTrialActive) {
      hasMarketplaceAccess = true;
      totalLimits.marketplace = Math.max(totalLimits.marketplace, 1);
    }

    // Determine if user can perform the requested action
    let canPerformAction = false;
    let reason = '';

    if (action === 'list_exchange_vehicle') {
      if (!hasExchangeAccess) {
        reason = 'You need an Exchange or Bundle subscription to list vehicles for swap.';
      } else if (currentCounts.exchange >= totalLimits.exchange) {
        reason = `You've reached your limit of ${totalLimits.exchange} exchange vehicle(s). Upgrade your plan to list more.`;
      } else {
        canPerformAction = true;
      }
    } else if (action === 'list_marketplace_vehicle') {
      if (!hasMarketplaceAccess) {
        reason = 'You need a Marketplace or Bundle subscription to list vehicles for sale.';
      } else if (currentCounts.marketplace >= totalLimits.marketplace) {
        reason = `You've reached your limit of ${totalLimits.marketplace} marketplace vehicle(s). Upgrade your plan to list more.`;
      } else {
        canPerformAction = true;
      }
    } else if (action === 'access_exchange') {
      canPerformAction = hasExchangeAccess;
      if (!canPerformAction) {
        reason = 'You need an Exchange or Bundle subscription to access the vehicle swap feature.';
      }
    } else if (action === 'access_marketplace') {
      canPerformAction = hasMarketplaceAccess;
      if (!canPerformAction) {
        reason = 'You need a Marketplace or Bundle subscription to access the premium marketplace.';
      }
    }

    return Response.json({
      canPerformAction,
      reason,
      limits: totalLimits,
      currentCounts,
      remainingSlots: {
        exchange: Math.max(0, totalLimits.exchange - currentCounts.exchange),
        marketplace: Math.max(0, totalLimits.marketplace - currentCounts.marketplace)
      },
      access: {
        exchange: hasExchangeAccess,
        marketplace: hasMarketplaceAccess
      },
      activePlans,
      isTrialExchange: exchangeTrialActive,
      isTrialMarketplace: marketplaceTrialActive
    });

  } catch (error) {
    console.error('Subscription check error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});