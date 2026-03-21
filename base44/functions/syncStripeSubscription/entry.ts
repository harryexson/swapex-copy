import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe@14.5.0';

const stripe = new Stripe(Deno.env.get("STRIPE_API_KEY"));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { sessionId } = await req.json();

    if (!sessionId) {
      return Response.json({ error: 'Session ID required' }, { status: 400 });
    }

    // Retrieve the checkout session
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription', 'customer']
    });

    console.log('Session retrieved:', {
      id: session.id,
      status: session.status,
      payment_status: session.payment_status,
      subscription: session.subscription?.id,
      customer: session.customer?.id
    });

    if (session.status !== 'complete') {
      return Response.json({ 
        error: 'Checkout not completed',
        status: session.status,
        payment_status: session.payment_status
      }, { status: 400 });
    }

    const { user_email, user_id, platform, plan_id, billing_cycle } = session.metadata;

    // Check if subscription already exists
    const existing = await base44.entities.Subscription.filter({
      stripe_subscription_id: session.subscription.id
    });

    if (existing.length > 0) {
      return Response.json({ 
        message: 'Subscription already exists',
        subscription: existing[0]
      });
    }

    // Create subscription record
    const subscription = await base44.asServiceRole.entities.Subscription.create({
      user_email: user_email || user.email,
      platform,
      plan_id,
      stripe_subscription_id: session.subscription.id,
      stripe_customer_id: session.customer.id,
      billing_cycle: billing_cycle || 'monthly',
      status: session.subscription.status,
      current_period_start: new Date(session.subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(session.subscription.current_period_end * 1000).toISOString(),
    });

    // Update user membership
    let updateData = {};
    if (platform === 'bundle') {
      updateData = {
        membership_status: 'active',
        membership_plan: plan_id,
        marketplace_membership_status: 'active',
        marketplace_plan: plan_id,
        bundle_subscription: true
      };
    } else if (platform === 'exchange') {
      updateData = { membership_status: 'active', membership_plan: plan_id };
    } else {
      updateData = { marketplace_membership_status: 'active', marketplace_plan: plan_id };
    }

    await base44.auth.updateMe(updateData);

    return Response.json({
      success: true,
      message: 'Subscription synced successfully',
      subscription,
      userUpdated: true
    });

  } catch (error) {
    console.error('Sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});