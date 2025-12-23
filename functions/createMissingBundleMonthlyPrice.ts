import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe@14.5.0';

const stripe = new Stripe(Deno.env.get("STRIPE_API_KEY"));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin only' }, { status: 403 });
    }

    // Create missing monthly price for bundle_1
    const monthlyPrice = await stripe.prices.create({
      product: 'prod_TcrBudDYEUAlO7', // bundle_1 product ID from Stripe catalog
      currency: 'usd',
      unit_amount: 7500, // $75.00
      recurring: {
        interval: 'month',
      },
      metadata: {
        plan_id: 'bundle_1',
        platform: 'bundle'
      }
    });

    console.log('Created monthly price for bundle_1:', monthlyPrice.id);

    // Update the database
    const plans = await base44.asServiceRole.entities.SubscriptionPlan.filter({
      plan_id: 'bundle_1',
      platform: 'bundle'
    });

    if (plans.length > 0) {
      for (const plan of plans) {
        await base44.asServiceRole.entities.SubscriptionPlan.update(plan.id, {
          stripe_price_id_monthly: monthlyPrice.id
        });
      }
      console.log('Updated database with new price ID');
    }

    return Response.json({
      success: true,
      monthlyPriceId: monthlyPrice.id,
      message: 'Created missing bundle_1 monthly price and updated database'
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});