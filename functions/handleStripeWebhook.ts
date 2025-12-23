import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe@14.5.0';

const stripe = new Stripe(Deno.env.get("STRIPE_API_KEY"));
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

Deno.serve(async (req) => {
  console.log('=== WEBHOOK RECEIVED ===');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Headers:', Object.fromEntries(req.headers.entries()));
  
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    console.log('Body length:', body.length);
    console.log('Has signature:', !!signature);

    let event;
    
    if (webhookSecret) {
      console.log('Validating with webhook secret...');
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
      console.log('Signature validation successful');
    } else {
      console.warn('WARNING: No webhook secret, parsing body directly');
      event = JSON.parse(body);
    }

    const { type, data } = event;
    console.log('Event type:', type);
    console.log('Event ID:', event.id);

    switch (type) {
      case 'checkout.session.completed': {
        const session = data.object;
        const { user_email, user_id, platform, plan_id, billing_cycle } = session.metadata;

        console.log('Checkout completed:', { user_email, platform, plan_id, subscription_id: session.subscription });

        // Create subscription record
        try {
          await base44.asServiceRole.entities.Subscription.create({
            user_email,
            platform,
            plan_id,
            stripe_subscription_id: session.subscription,
            stripe_customer_id: session.customer,
            billing_cycle: billing_cycle || 'monthly',
            status: 'trialing',
            current_period_start: new Date().toISOString(),
          });
          console.log('Subscription record created');
        } catch (error) {
          console.error('Failed to create subscription record:', error);
        }

        // Update user membership status based on platform
        try {
          const users = user_id 
            ? await base44.asServiceRole.entities.User.filter({ id: user_id })
            : await base44.asServiceRole.entities.User.filter({ email: user_email });
            
          if (users.length > 0) {
            let updateData = {};
            
            if (platform === 'bundle') {
              // Bundle gives access to both platforms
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
            
            await base44.asServiceRole.entities.User.update(users[0].id, updateData);
            console.log('User membership updated:', updateData);
          }
        } catch (error) {
          console.error('Failed to update user membership:', error);
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = data.object;
        const { user_email, platform } = subscription.metadata;

        // Find and update subscription record
        const subs = await base44.asServiceRole.entities.Subscription.filter({
          stripe_subscription_id: subscription.id
        });

        if (subs.length > 0) {
          await base44.asServiceRole.entities.Subscription.update(subs[0].id, {
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end
          });
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = data.object;
        const { user_email, platform } = subscription.metadata;

        // Update subscription record
        const subs = await base44.asServiceRole.entities.Subscription.filter({
          stripe_subscription_id: subscription.id
        });

        if (subs.length > 0) {
          await base44.asServiceRole.entities.Subscription.update(subs[0].id, {
            status: 'cancelled'
          });
        }

        // Update user status
        if (user_email) {
          const users = await base44.asServiceRole.entities.User.filter({ email: user_email });
          if (users.length > 0) {
            let updateData = {};
            
            if (platform === 'bundle') {
              updateData = {
                membership_status: 'cancelled',
                marketplace_membership_status: 'cancelled',
                bundle_subscription: false
              };
            } else if (platform === 'exchange') {
              updateData = { membership_status: 'cancelled' };
            } else {
              updateData = { marketplace_membership_status: 'cancelled' };
            }
            
            await base44.asServiceRole.entities.User.update(users[0].id, updateData);
          }
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = data.object;
        const subscriptionId = invoice.subscription;

        const subs = await base44.asServiceRole.entities.Subscription.filter({
          stripe_subscription_id: subscriptionId
        });

        if (subs.length > 0) {
          await base44.asServiceRole.entities.Subscription.update(subs[0].id, {
            status: 'past_due'
          });
        }
        break;
      }
    }

    console.log('=== WEBHOOK PROCESSED SUCCESSFULLY ===');
    return Response.json({ received: true });

  } catch (error) {
    console.error('=== WEBHOOK ERROR ===');
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    return Response.json({ error: error.message }, { status: 400 });
  }
});