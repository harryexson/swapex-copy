import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin only' }, { status: 403 });
    }

    // Get recent subscriptions
    const subscriptions = await base44.asServiceRole.entities.Subscription.list('-created_date', 10);
    
    // Get webhook endpoint info
    const webhookInfo = {
      webhookUrl: `${req.headers.get('origin')}/functions/handleStripeWebhook`,
      expectedFormat: 'POST with stripe-signature header',
      secretRequired: 'STRIPE_WEBHOOK_SECRET env variable',
      recentSubscriptions: subscriptions.length
    };

    return Response.json({
      webhookInfo,
      subscriptions,
      troubleshooting: [
        'Verify webhook is configured in Stripe Dashboard',
        'Check webhook secret matches STRIPE_WEBHOOK_SECRET',
        'Ensure webhook events include: checkout.session.completed, customer.subscription.updated, customer.subscription.deleted',
        'Test webhook using Stripe CLI or Dashboard test mode'
      ]
    });

  } catch (error) {
    console.error('Debug error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});