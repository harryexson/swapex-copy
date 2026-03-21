import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe@17.5.0';

const stripe = new Stripe(Deno.env.get("STRIPE_API_KEY"));

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { action, subscriptionId, platform } = await req.json();

        if (!action) {
            return Response.json({ error: 'Action required' }, { status: 400 });
        }

        let result;

        if (action === 'cancel') {
            if (!subscriptionId) {
                return Response.json({ error: 'Subscription ID required' }, { status: 400 });
            }

            const cancelledSub = await stripe.subscriptions.update(subscriptionId, {
                cancel_at_period_end: true
            });

            const subs = await base44.entities.Subscription.filter({ stripe_subscription_id: subscriptionId });
            if (subs.length > 0) {
                await base44.asServiceRole.entities.Subscription.update(subs[0].id, { cancel_at_period_end: true });
            }

            result = {
                success: true,
                message: 'Subscription will be cancelled at the end of the billing period',
                subscription: cancelledSub
            };
        } else if (action === 'reactivate') {
            if (!subscriptionId) {
                return Response.json({ error: 'Subscription ID required' }, { status: 400 });
            }

            const reactivatedSub = await stripe.subscriptions.update(subscriptionId, {
                cancel_at_period_end: false
            });

            const subs = await base44.entities.Subscription.filter({ stripe_subscription_id: subscriptionId });
            if (subs.length > 0) {
                await base44.asServiceRole.entities.Subscription.update(subs[0].id, { cancel_at_period_end: false });
            }

            result = {
                success: true,
                message: 'Subscription reactivated successfully',
                subscription: reactivatedSub
            };
        } else if (action === 'cancel_immediately') {
            if (!subscriptionId) {
                return Response.json({ error: 'Subscription ID required' }, { status: 400 });
            }

            const deletedSub = await stripe.subscriptions.cancel(subscriptionId);

            const subs = await base44.entities.Subscription.filter({ stripe_subscription_id: subscriptionId });
            if (subs.length > 0) {
                await base44.asServiceRole.entities.Subscription.update(subs[0].id, { status: 'cancelled' });
            }

            result = {
                success: true,
                message: 'Subscription cancelled immediately',
                subscription: deletedSub
            };
        } else if (action === 'get_portal_url') {
            const subscriptions = await base44.entities.Subscription.filter({ user_email: user.email });

            if (subscriptions.length === 0) {
                return Response.json({ error: 'No active subscription found' }, { status: 404 });
            }

            const customerId = subscriptions[0].stripe_customer_id;

            const portalSession = await stripe.billingPortal.sessions.create({
                customer: customerId,
                return_url: `${new URL(req.url).origin}/Dashboard`
            });

            result = {
                success: true,
                url: portalSession.url
            };
        } else if (action === 'update_payment_method') {
            const userSubs = await base44.entities.Subscription.filter({ user_email: user.email });

            if (userSubs.length === 0) {
                return Response.json({ error: 'No subscription found' }, { status: 404 });
            }

            const custId = userSubs[0].stripe_customer_id;

            const updateSession = await stripe.billingPortal.sessions.create({
                customer: custId,
                return_url: `${new URL(req.url).origin}/Dashboard`,
                flow_data: {
                    type: 'payment_method_update'
                }
            });

            result = {
                success: true,
                url: updateSession.url
            };
        } else {
            return Response.json({ error: 'Invalid action' }, { status: 400 });
        }

        return Response.json(result);

    } catch (error) {
        console.error('Subscription management error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});