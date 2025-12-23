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

    const { priceId, platform, planId, billingCycle, successUrl, cancelUrl } = await req.json();

    if (!priceId || !platform || !planId) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if user already has a Stripe customer ID
    let customerId = platform === 'bundle' 
      ? user.stripe_customer_id_bundle
      : platform === 'exchange' 
        ? user.stripe_customer_id_exchange 
        : user.stripe_customer_id_marketplace;

    // Create customer if doesn't exist
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.full_name,
        metadata: {
          user_id: user.id,
          platform: platform
        }
      });
      customerId = customer.id;

      // Save customer ID to user
      const updateData = platform === 'bundle'
        ? { stripe_customer_id_bundle: customerId }
        : platform === 'exchange' 
          ? { stripe_customer_id_exchange: customerId }
          : { stripe_customer_id_marketplace: customerId };
      
      await base44.auth.updateMe(updateData);
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl || `${req.headers.get('origin')}/SubscriptionSuccess?platform=${platform}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${req.headers.get('origin')}/Pricing`,
      metadata: {
        user_email: user.email,
        user_id: user.id,
        platform: platform,
        plan_id: planId,
        billing_cycle: billingCycle
      },
      subscription_data: {
        metadata: {
          user_email: user.email,
          user_id: user.id,
          platform: platform,
          plan_id: planId
        },
        trial_period_days: 14
      },
      allow_promotion_codes: true,
      billing_address_collection: 'auto'
    });

    console.log('Checkout session created:', {
      sessionId: session.id,
      customerId: customerId,
      user_email: user.email,
      platform,
      plan_id: planId
    });

    return Response.json({ 
      sessionId: session.id,
      url: session.url 
    });

  } catch (error) {
    console.error('Checkout error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});