import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe@14.5.0';

const stripe = new Stripe(Deno.env.get("STRIPE_API_KEY"));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { testPlatform = 'exchange' } = await req.json();

    console.log('Creating test subscription for platform:', testPlatform);

    // Get appropriate price ID based on platform
    const priceIds = {
      exchange: 'price_1Sfb6GEmNtS0X4tObjSGY1sU', // Exchange Basic Monthly
      marketplace: 'price_1Sfb5REmNtS0X4tOL6xyw9H7', // Marketplace Basic Monthly
      bundle: 'price_1SfdY1EmNtS0X4tOh7HmSN8s' // Bundle Starter Monthly
    };

    const priceId = priceIds[testPlatform];

    // Create or get customer
    let customerId = user.stripe_customer_id_exchange;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.full_name,
        metadata: { user_id: user.id, platform: testPlatform }
      });
      customerId = customer.id;
      await base44.auth.updateMe({ stripe_customer_id_exchange: customerId });
    }

    // Create a subscription directly (simulating successful payment)
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      trial_period_days: 14,
      metadata: {
        user_email: user.email,
        user_id: user.id,
        platform: testPlatform,
        plan_id: testPlatform === 'bundle' ? 'bundle_1' : `${testPlatform}_1`,
        billing_cycle: 'monthly'
      }
    });

    console.log('Subscription created:', subscription.id);

    // Create subscription record in database
    const dbSubscription = await base44.asServiceRole.entities.Subscription.create({
      user_email: user.email,
      platform: testPlatform,
      plan_id: testPlatform === 'bundle' ? 'bundle_1' : `${testPlatform}_1`,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: customerId,
      billing_cycle: 'monthly',
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
    });

    // Update user membership
    let updateData = {};
    if (testPlatform === 'bundle') {
      updateData = {
        membership_status: 'active',
        membership_plan: 'bundle_1',
        marketplace_membership_status: 'active',
        marketplace_plan: 'bundle_1',
        bundle_subscription: true
      };
    } else if (testPlatform === 'exchange') {
      updateData = { membership_status: 'active', membership_plan: 'exchange_1' };
    } else {
      updateData = { marketplace_membership_status: 'active', marketplace_plan: 'marketplace_1' };
    }

    await base44.auth.updateMe(updateData);

    return Response.json({
      success: true,
      message: 'Test subscription created successfully',
      subscription: {
        stripe_id: subscription.id,
        db_id: dbSubscription.id,
        status: subscription.status,
        platform: testPlatform,
        trial_end: new Date(subscription.trial_end * 1000).toISOString()
      }
    });

  } catch (error) {
    console.error('Test error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});