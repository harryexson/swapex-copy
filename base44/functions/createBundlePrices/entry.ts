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

        // Create Bundle 1 product (1 vehicle)
        const bundle1Product = await stripe.products.create({
            name: 'SWAPEX Bundle Starter',
            description: '1 vehicle total (Exchange + Marketplace)',
            metadata: { platform: 'bundle', plan_id: 'bundle_1' }
        });
        const b1Monthly = await stripe.prices.create({
            product: bundle1Product.id,
            currency: 'usd',
            unit_amount: 7500,
            recurring: { interval: 'month' }
        });
        const b1Annual = await stripe.prices.create({
            product: bundle1Product.id,
            currency: 'usd',
            unit_amount: 78000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'bundle_1', monthly: b1Monthly.id, annual: b1Annual.id });

        // Create Bundle 2 product (2 vehicles)
        const bundle2Product = await stripe.products.create({
            name: 'SWAPEX Bundle Plus',
            description: '2 vehicles total (Exchange + Marketplace)',
            metadata: { platform: 'bundle', plan_id: 'bundle_2' }
        });
        const b2Monthly = await stripe.prices.create({
            product: bundle2Product.id,
            currency: 'usd',
            unit_amount: 12500,
            recurring: { interval: 'month' }
        });
        const b2Annual = await stripe.prices.create({
            product: bundle2Product.id,
            currency: 'usd',
            unit_amount: 126000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'bundle_2', monthly: b2Monthly.id, annual: b2Annual.id });

        // Create Bundle Pro product (3-5 vehicles)
        const bundleProProduct = await stripe.products.create({
            name: 'SWAPEX Bundle Pro',
            description: '3-5 vehicles total (Exchange + Marketplace)',
            metadata: { platform: 'bundle', plan_id: 'bundle_pro' }
        });
        const bProMonthly = await stripe.prices.create({
            product: bundleProProduct.id,
            currency: 'usd',
            unit_amount: 19500,
            recurring: { interval: 'month' }
        });
        const bProAnnual = await stripe.prices.create({
            product: bundleProProduct.id,
            currency: 'usd',
            unit_amount: 198000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'bundle_pro', monthly: bProMonthly.id, annual: bProAnnual.id });

        // Create Bundle Unlimited product
        const bundleUnlimitedProduct = await stripe.products.create({
            name: 'SWAPEX Bundle Enterprise',
            description: 'Unlimited vehicles (Exchange + Marketplace)',
            metadata: { platform: 'bundle', plan_id: 'bundle_unlimited' }
        });
        const bUnlimitedMonthly = await stripe.prices.create({
            product: bundleUnlimitedProduct.id,
            currency: 'usd',
            unit_amount: 39500,
            recurring: { interval: 'month' }
        });
        const bUnlimitedAnnual = await stripe.prices.create({
            product: bundleUnlimitedProduct.id,
            currency: 'usd',
            unit_amount: 396000,
            recurring: { interval: 'year' }
        });
        updates.push({ plan_id: 'bundle_unlimited', monthly: bUnlimitedMonthly.id, annual: bUnlimitedAnnual.id });

        // Update database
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
            message: 'Bundle prices created and database updated',
            updates
        });

    } catch (error) {
        console.error('Bundle price error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});