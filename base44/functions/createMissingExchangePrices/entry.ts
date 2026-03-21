import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe@14.5.0';

const stripe = new Stripe(Deno.env.get("STRIPE_API_KEY"));

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
        }

        const pricesCreated = [];

        // First, create the missing Exchange products
        // Exchange Basic - $45/mo, $450/yr
        const exchangeBasic = await stripe.products.create({
            name: 'SWAPEX Exchange Basic',
            description: 'List 1 vehicle for swap',
            metadata: { platform: 'exchange', plan_id: 'exchange_1' }
        });
        const ex1Monthly = await stripe.prices.create({
            product: exchangeBasic.id,
            currency: 'usd',
            unit_amount: 4500,
            recurring: { interval: 'month' }
        });
        const ex1Annual = await stripe.prices.create({
            product: exchangeBasic.id,
            currency: 'usd',
            unit_amount: 45000,
            recurring: { interval: 'year' }
        });
        pricesCreated.push({
            plan_id: 'exchange_1',
            productId: exchangeBasic.id,
            monthlyPriceId: ex1Monthly.id,
            annualPriceId: ex1Annual.id
        });

        // Exchange Plus - $75/mo, $750/yr
        const exchangePlus = await stripe.products.create({
            name: 'SWAPEX Exchange Plus',
            description: 'List 2 vehicles for swap',
            metadata: { platform: 'exchange', plan_id: 'exchange_2' }
        });
        const ex2Monthly = await stripe.prices.create({
            product: exchangePlus.id,
            currency: 'usd',
            unit_amount: 7500,
            recurring: { interval: 'month' }
        });
        const ex2Annual = await stripe.prices.create({
            product: exchangePlus.id,
            currency: 'usd',
            unit_amount: 75000,
            recurring: { interval: 'year' }
        });
        pricesCreated.push({
            plan_id: 'exchange_2',
            productId: exchangePlus.id,
            monthlyPriceId: ex2Monthly.id,
            annualPriceId: ex2Annual.id
        });

        // Update database
        for (const price of pricesCreated) {
            const plans = await base44.asServiceRole.entities.SubscriptionPlan.filter({
                plan_id: price.plan_id
            });

            if (plans.length > 0) {
                await base44.asServiceRole.entities.SubscriptionPlan.update(plans[0].id, {
                    stripe_price_id_monthly: price.monthlyPriceId,
                    stripe_price_id_annual: price.annualPriceId
                });
            }
        }

        return Response.json({
            success: true,
            message: 'Missing Exchange prices created and database updated',
            prices: pricesCreated
        });

    } catch (error) {
        console.error('Price creation error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});