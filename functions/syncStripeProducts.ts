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

        // Create missing prices for marketplace_1 ($30/mo, $300/yr)
        const mp1Monthly = await stripe.prices.create({
            product: 'prod_TcqgtXGvijeace',
            currency: 'usd',
            unit_amount: 3000,
            recurring: { interval: 'month' }
        });
        const mp1Annual = await stripe.prices.create({
            product: 'prod_TcqgtXGvijeace',
            currency: 'usd',
            unit_amount: 30000,
            recurring: { interval: 'year' }
        });
        pricesCreated.push({ plan_id: 'marketplace_1', monthlyPriceId: mp1Monthly.id, annualPriceId: mp1Annual.id });

        // Create missing prices for marketplace_2 ($60/mo, $600/yr)
        const mp2Monthly = await stripe.prices.create({
            product: 'prod_TcqgveZatxCORf',
            currency: 'usd',
            unit_amount: 6000,
            recurring: { interval: 'month' }
        });
        const mp2Annual = await stripe.prices.create({
            product: 'prod_TcqgveZatxCORf',
            currency: 'usd',
            unit_amount: 60000,
            recurring: { interval: 'year' }
        });
        pricesCreated.push({ plan_id: 'marketplace_2', monthlyPriceId: mp2Monthly.id, annualPriceId: mp2Annual.id });

        // Create missing prices for marketplace_pro ($100/mo, $1000/yr)
        const mpProMonthly = await stripe.prices.create({
            product: 'prod_TcqgrRIysBCgTt',
            currency: 'usd',
            unit_amount: 10000,
            recurring: { interval: 'month' }
        });
        const mpProAnnual = await stripe.prices.create({
            product: 'prod_TcqgrRIysBCgTt',
            currency: 'usd',
            unit_amount: 100000,
            recurring: { interval: 'year' }
        });
        pricesCreated.push({ plan_id: 'marketplace_pro', monthlyPriceId: mpProMonthly.id, annualPriceId: mpProAnnual.id });

        // Create missing prices for exchange_pro ($125/mo, $1250/yr)
        const exProMonthly = await stripe.prices.create({
            product: 'prod_Tcqgq6wlSoz1N7',
            currency: 'usd',
            unit_amount: 12500,
            recurring: { interval: 'month' }
        });
        const exProAnnual = await stripe.prices.create({
            product: 'prod_Tcqgq6wlSoz1N7',
            currency: 'usd',
            unit_amount: 125000,
            recurring: { interval: 'year' }
        });
        pricesCreated.push({ plan_id: 'exchange_pro', monthlyPriceId: exProMonthly.id, annualPriceId: exProAnnual.id });

        // Create missing prices for exchange_unlimited ($250/mo, $2500/yr)
        const exUnlimitedMonthly = await stripe.prices.create({
            product: 'prod_TcqgiV0FlhMoc4',
            currency: 'usd',
            unit_amount: 25000,
            recurring: { interval: 'month' }
        });
        const exUnlimitedAnnual = await stripe.prices.create({
            product: 'prod_TcqgiV0FlhMoc4',
            currency: 'usd',
            unit_amount: 250000,
            recurring: { interval: 'year' }
        });
        pricesCreated.push({ plan_id: 'exchange_unlimited', monthlyPriceId: exUnlimitedMonthly.id, annualPriceId: exUnlimitedAnnual.id });

        // Update database with all price IDs (including existing bundle plans)
        const allPriceUpdates = [
            { plan_id: 'bundle_1', monthlyPriceId: 'price_1SfayxEmNtS0X4tOdmLhA5Sx', annualPriceId: 'price_1SfayxEmNtS0X4tO0Gailpxo' },
            { plan_id: 'bundle_2', monthlyPriceId: 'price_1SfayyEmNtS0X4tO6Q5WMDcM', annualPriceId: 'price_1SfayyEmNtS0X4tOwbsQSm2i' },
            { plan_id: 'bundle_pro', monthlyPriceId: 'price_1SfayyEmNtS0X4tO8CEznGQ1', annualPriceId: 'price_1SfayyEmNtS0X4tOjNeYICqz' },
            { plan_id: 'bundle_unlimited', monthlyPriceId: 'price_1SfayzEmNtS0X4tOAcVYhDVn', annualPriceId: 'price_1SfayzEmNtS0X4tOKFZTYa9F' },
            { plan_id: 'marketplace_unlimited', monthlyPriceId: 'price_1SfaywEmNtS0X4tOk69jJoMn', annualPriceId: 'price_1SfayxEmNtS0X4tOwUTz0OZs' },
            ...pricesCreated
        ];

        for (const price of allPriceUpdates) {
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
            message: 'All Stripe prices created and database synced',
            pricesCreated: pricesCreated.length,
            totalUpdated: allPriceUpdates.length
        });

    } catch (error) {
        console.error('Sync error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});