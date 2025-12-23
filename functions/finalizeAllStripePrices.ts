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

        const updates = [];

        // Create Exchange Basic product + prices ($45/mo, $450/yr)
        const exBasic = await stripe.products.create({
            name: 'SWAPEX Exchange Basic',
            description: 'List 1 vehicle for swap',
            metadata: { platform: 'exchange', plan_id: 'exchange_1' }
        });
        const exBasicMonthly = await stripe.prices.create({
            product: exBasic.id,
            currency: 'usd',
            unit_amount: 4500,
            recurring: { interval: 'month' }
        });
        const exBasicAnnual = await stripe.prices.create({
            product: exBasic.id,
            currency: 'usd',
            unit_amount: 45000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'exchange_1', monthly: exBasicMonthly.id, annual: exBasicAnnual.id });

        // Create Exchange Plus product + prices ($75/mo, $750/yr)
        const exPlus = await stripe.products.create({
            name: 'SWAPEX Exchange Plus',
            description: 'List 2 vehicles for swap',
            metadata: { platform: 'exchange', plan_id: 'exchange_2' }
        });
        const exPlusMonthly = await stripe.prices.create({
            product: exPlus.id,
            currency: 'usd',
            unit_amount: 7500,
            recurring: { interval: 'month' }
        });
        const exPlusAnnual = await stripe.prices.create({
            product: exPlus.id,
            currency: 'usd',
            unit_amount: 75000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'exchange_2', monthly: exPlusMonthly.id, annual: exPlusAnnual.id });

        // Create prices for marketplace_1 ($30/mo, $300/yr)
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
        updates.push({ plan_id: 'marketplace_1', monthly: mp1Monthly.id, annual: mp1Annual.id });

        // Create prices for marketplace_unlimited ($200/mo, $2000/yr)
        const mpUnlimitedMonthly = await stripe.prices.create({
            product: 'prod_TcqgIL39fETnCa',
            currency: 'usd',
            unit_amount: 20000,
            recurring: { interval: 'month' }
        });
        const mpUnlimitedAnnual = await stripe.prices.create({
            product: 'prod_TcqgIL39fETnCa',
            currency: 'usd',
            unit_amount: 200000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'marketplace_unlimited', monthly: mpUnlimitedMonthly.id, annual: mpUnlimitedAnnual.id });

        // Create prices for bundle_1 ($75/mo, $780/yr)
        const bundle1Monthly = await stripe.prices.create({
            product: 'prod_Tcqgx7vOirYGFq',
            currency: 'usd',
            unit_amount: 7500,
            recurring: { interval: 'month' }
        });
        const bundle1Annual = await stripe.prices.create({
            product: 'prod_Tcqgx7vOirYGFq',
            currency: 'usd',
            unit_amount: 78000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'bundle_1', monthly: bundle1Monthly.id, annual: bundle1Annual.id });

        // Create prices for bundle_2 ($125/mo, $1260/yr)
        const bundle2Monthly = await stripe.prices.create({
            product: 'prod_Tcqgnq9GaC349f',
            currency: 'usd',
            unit_amount: 12500,
            recurring: { interval: 'month' }
        });
        const bundle2Annual = await stripe.prices.create({
            product: 'prod_Tcqgnq9GaC349f',
            currency: 'usd',
            unit_amount: 126000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'bundle_2', monthly: bundle2Monthly.id, annual: bundle2Annual.id });

        // Create prices for bundle_pro ($195/mo, $1980/yr)
        const bundleProMonthly = await stripe.prices.create({
            product: 'prod_TcqgZvFm3Ilr3u',
            currency: 'usd',
            unit_amount: 19500,
            recurring: { interval: 'month' }
        });
        const bundleProAnnual = await stripe.prices.create({
            product: 'prod_TcqgZvFm3Ilr3u',
            currency: 'usd',
            unit_amount: 198000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'bundle_pro', monthly: bundleProMonthly.id, annual: bundleProAnnual.id });

        // Create prices for bundle_unlimited ($395/mo, $3960/yr)
        const bundleUnlimitedMonthly = await stripe.prices.create({
            product: 'prod_TcqgWaY1DNN5ig',
            currency: 'usd',
            unit_amount: 39500,
            recurring: { interval: 'month' }
        });
        const bundleUnlimitedAnnual = await stripe.prices.create({
            product: 'prod_TcqgWaY1DNN5ig',
            currency: 'usd',
            unit_amount: 396000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'bundle_unlimited', monthly: bundleUnlimitedMonthly.id, annual: bundleUnlimitedAnnual.id });

        // Update database with all new price IDs
        for (const update of updates) {
            const plans = await base44.asServiceRole.entities.SubscriptionPlan.filter({
                plan_id: update.plan_id
            });

            if (plans.length > 0) {
                await base44.asServiceRole.entities.SubscriptionPlan.update(plans[0].id, {
                    stripe_price_id_monthly: update.monthly,
                    stripe_price_id_annual: update.annual
                });
            }
        }

        return Response.json({
            success: true,
            message: 'All missing Stripe prices created and database synced',
            updates
        });

    } catch (error) {
        console.error('Finalize error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});