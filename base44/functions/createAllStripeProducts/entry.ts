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

        const productsCreated = [];

        // Exchange Plans
        // Exchange Basic - $45/mo
        const exchangeBasic = await stripe.products.create({
            name: 'SWAPEX Exchange Basic',
            description: 'List 1 vehicle for swap',
            metadata: { platform: 'exchange', plan_id: 'exchange_1' }
        });
        const exchangeBasicMonthly = await stripe.prices.create({
            product: exchangeBasic.id,
            currency: 'usd',
            unit_amount: 4500,
            recurring: { interval: 'month' }
        });
        const exchangeBasicAnnual = await stripe.prices.create({
            product: exchangeBasic.id,
            currency: 'usd',
            unit_amount: 45000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'exchange_1',
            monthlyPriceId: exchangeBasicMonthly.id,
            annualPriceId: exchangeBasicAnnual.id
        });

        // Exchange Plus - $75/mo
        const exchangePlus = await stripe.products.create({
            name: 'SWAPEX Exchange Plus',
            description: 'List 2 vehicles for swap',
            metadata: { platform: 'exchange', plan_id: 'exchange_2' }
        });
        const exchangePlusMonthly = await stripe.prices.create({
            product: exchangePlus.id,
            currency: 'usd',
            unit_amount: 7500,
            recurring: { interval: 'month' }
        });
        const exchangePlusAnnual = await stripe.prices.create({
            product: exchangePlus.id,
            currency: 'usd',
            unit_amount: 75000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'exchange_2',
            monthlyPriceId: exchangePlusMonthly.id,
            annualPriceId: exchangePlusAnnual.id
        });

        // Exchange Pro - $125/mo
        const exchangePro = await stripe.products.create({
            name: 'SWAPEX Exchange Pro',
            description: 'List 3-5 vehicles for swap',
            metadata: { platform: 'exchange', plan_id: 'exchange_pro' }
        });
        const exchangeProMonthly = await stripe.prices.create({
            product: exchangePro.id,
            currency: 'usd',
            unit_amount: 12500,
            recurring: { interval: 'month' }
        });
        const exchangeProAnnual = await stripe.prices.create({
            product: exchangePro.id,
            currency: 'usd',
            unit_amount: 125000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'exchange_pro',
            monthlyPriceId: exchangeProMonthly.id,
            annualPriceId: exchangeProAnnual.id
        });

        // Exchange Unlimited - $250/mo
        const exchangeUnlimited = await stripe.products.create({
            name: 'SWAPEX Exchange Unlimited',
            description: 'Unlimited vehicles for swap',
            metadata: { platform: 'exchange', plan_id: 'exchange_unlimited' }
        });
        const exchangeUnlimitedMonthly = await stripe.prices.create({
            product: exchangeUnlimited.id,
            currency: 'usd',
            unit_amount: 25000,
            recurring: { interval: 'month' }
        });
        const exchangeUnlimitedAnnual = await stripe.prices.create({
            product: exchangeUnlimited.id,
            currency: 'usd',
            unit_amount: 250000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'exchange_unlimited',
            monthlyPriceId: exchangeUnlimitedMonthly.id,
            annualPriceId: exchangeUnlimitedAnnual.id
        });

        // Marketplace Plans
        // Marketplace Basic - $30/mo
        const marketplaceBasic = await stripe.products.create({
            name: 'SWAPEX Marketplace Basic',
            description: 'List 1 vehicle for sale',
            metadata: { platform: 'marketplace', plan_id: 'marketplace_1' }
        });
        const marketplaceBasicMonthly = await stripe.prices.create({
            product: marketplaceBasic.id,
            currency: 'usd',
            unit_amount: 3000,
            recurring: { interval: 'month' }
        });
        const marketplaceBasicAnnual = await stripe.prices.create({
            product: marketplaceBasic.id,
            currency: 'usd',
            unit_amount: 30000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'marketplace_1',
            monthlyPriceId: marketplaceBasicMonthly.id,
            annualPriceId: marketplaceBasicAnnual.id
        });

        // Marketplace Plus - $60/mo
        const marketplacePlus = await stripe.products.create({
            name: 'SWAPEX Marketplace Plus',
            description: 'List 2 vehicles for sale',
            metadata: { platform: 'marketplace', plan_id: 'marketplace_2' }
        });
        const marketplacePlusMonthly = await stripe.prices.create({
            product: marketplacePlus.id,
            currency: 'usd',
            unit_amount: 6000,
            recurring: { interval: 'month' }
        });
        const marketplacePlusAnnual = await stripe.prices.create({
            product: marketplacePlus.id,
            currency: 'usd',
            unit_amount: 60000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'marketplace_2',
            monthlyPriceId: marketplacePlusMonthly.id,
            annualPriceId: marketplacePlusAnnual.id
        });

        // Marketplace Pro - $100/mo
        const marketplacePro = await stripe.products.create({
            name: 'SWAPEX Marketplace Pro',
            description: 'List 3-5 vehicles for sale',
            metadata: { platform: 'marketplace', plan_id: 'marketplace_pro' }
        });
        const marketplaceProMonthly = await stripe.prices.create({
            product: marketplacePro.id,
            currency: 'usd',
            unit_amount: 10000,
            recurring: { interval: 'month' }
        });
        const marketplaceProAnnual = await stripe.prices.create({
            product: marketplacePro.id,
            currency: 'usd',
            unit_amount: 100000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'marketplace_pro',
            monthlyPriceId: marketplaceProMonthly.id,
            annualPriceId: marketplaceProAnnual.id
        });

        // Marketplace Unlimited - $200/mo
        const marketplaceUnlimited = await stripe.products.create({
            name: 'SWAPEX Marketplace Unlimited',
            description: 'Unlimited vehicles for sale',
            metadata: { platform: 'marketplace', plan_id: 'marketplace_unlimited' }
        });
        const marketplaceUnlimitedMonthly = await stripe.prices.create({
            product: marketplaceUnlimited.id,
            currency: 'usd',
            unit_amount: 20000,
            recurring: { interval: 'month' }
        });
        const marketplaceUnlimitedAnnual = await stripe.prices.create({
            product: marketplaceUnlimited.id,
            currency: 'usd',
            unit_amount: 200000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'marketplace_unlimited',
            monthlyPriceId: marketplaceUnlimitedMonthly.id,
            annualPriceId: marketplaceUnlimitedAnnual.id
        });

        // Bundle Plans
        // Bundle Starter - $75/mo
        const bundleStarter = await stripe.products.create({
            name: 'SWAPEX Bundle Starter',
            description: '1 vehicle total (Exchange + Marketplace)',
            metadata: { platform: 'bundle', plan_id: 'bundle_1' }
        });
        const bundleStarterMonthly = await stripe.prices.create({
            product: bundleStarter.id,
            currency: 'usd',
            unit_amount: 7500,
            recurring: { interval: 'month' }
        });
        const bundleStarterAnnual = await stripe.prices.create({
            product: bundleStarter.id,
            currency: 'usd',
            unit_amount: 78000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'bundle_1',
            monthlyPriceId: bundleStarterMonthly.id,
            annualPriceId: bundleStarterAnnual.id
        });

        // Bundle Plus - $125/mo
        const bundlePlus = await stripe.products.create({
            name: 'SWAPEX Bundle Plus',
            description: '2 vehicles total (Exchange + Marketplace)',
            metadata: { platform: 'bundle', plan_id: 'bundle_2' }
        });
        const bundlePlusMonthly = await stripe.prices.create({
            product: bundlePlus.id,
            currency: 'usd',
            unit_amount: 12500,
            recurring: { interval: 'month' }
        });
        const bundlePlusAnnual = await stripe.prices.create({
            product: bundlePlus.id,
            currency: 'usd',
            unit_amount: 126000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'bundle_2',
            monthlyPriceId: bundlePlusMonthly.id,
            annualPriceId: bundlePlusAnnual.id
        });

        // Bundle Pro - $195/mo
        const bundlePro = await stripe.products.create({
            name: 'SWAPEX Bundle Pro',
            description: '3-5 vehicles total (Exchange + Marketplace)',
            metadata: { platform: 'bundle', plan_id: 'bundle_pro' }
        });
        const bundleProMonthly = await stripe.prices.create({
            product: bundlePro.id,
            currency: 'usd',
            unit_amount: 19500,
            recurring: { interval: 'month' }
        });
        const bundleProAnnual = await stripe.prices.create({
            product: bundlePro.id,
            currency: 'usd',
            unit_amount: 198000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'bundle_pro',
            monthlyPriceId: bundleProMonthly.id,
            annualPriceId: bundleProAnnual.id
        });

        // Bundle Unlimited - $395/mo
        const bundleUnlimited = await stripe.products.create({
            name: 'SWAPEX Bundle Unlimited',
            description: 'Unlimited vehicles (Exchange + Marketplace)',
            metadata: { platform: 'bundle', plan_id: 'bundle_unlimited' }
        });
        const bundleUnlimitedMonthly = await stripe.prices.create({
            product: bundleUnlimited.id,
            currency: 'usd',
            unit_amount: 39500,
            recurring: { interval: 'month' }
        });
        const bundleUnlimitedAnnual = await stripe.prices.create({
            product: bundleUnlimited.id,
            currency: 'usd',
            unit_amount: 396000,
            recurring: { interval: 'year' }
        });
        productsCreated.push({
            plan_id: 'bundle_unlimited',
            monthlyPriceId: bundleUnlimitedMonthly.id,
            annualPriceId: bundleUnlimitedAnnual.id
        });

        // Update database with real Stripe price IDs
        for (const product of productsCreated) {
            const plans = await base44.asServiceRole.entities.SubscriptionPlan.filter({
                plan_id: product.plan_id
            });

            if (plans.length > 0) {
                await base44.asServiceRole.entities.SubscriptionPlan.update(plans[0].id, {
                    stripe_price_id_monthly: product.monthlyPriceId,
                    stripe_price_id_annual: product.annualPriceId
                });
            }
        }

        return Response.json({
            success: true,
            message: 'All Stripe products created and database updated',
            products: productsCreated
        });

    } catch (error) {
        console.error('Stripe setup error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});