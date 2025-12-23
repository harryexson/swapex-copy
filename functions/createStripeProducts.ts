import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe@17.5.0';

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
        const exchangeBasic = await stripe.products.create({
            name: 'SWAPEX Exchange Basic',
            description: 'List 1 vehicle for swap with full platform features',
            metadata: { platform: 'exchange', plan_id: 'exchange_basic', tier: 'basic' }
        });

        const exchangeBasicMonthly = await stripe.prices.create({
            product: exchangeBasic.id,
            currency: 'usd',
            unit_amount: 4500,
            recurring: { interval: 'month' },
            metadata: { billing_cycle: 'monthly' }
        });

        const exchangeBasicAnnual = await stripe.prices.create({
            product: exchangeBasic.id,
            currency: 'usd',
            unit_amount: 45000,
            recurring: { interval: 'year' },
            metadata: { billing_cycle: 'annual' }
        });

        productsCreated.push({
            name: 'Exchange Basic',
            productId: exchangeBasic.id,
            monthlyPriceId: exchangeBasicMonthly.id,
            annualPriceId: exchangeBasicAnnual.id
        });

        const exchangePlus = await stripe.products.create({
            name: 'SWAPEX Exchange Plus',
            description: 'List up to 2 vehicles for swap with premium features',
            metadata: { platform: 'exchange', plan_id: 'exchange_plus', tier: 'plus' }
        });

        const exchangePlusMonthly = await stripe.prices.create({
            product: exchangePlus.id,
            currency: 'usd',
            unit_amount: 7500,
            recurring: { interval: 'month' },
            metadata: { billing_cycle: 'monthly' }
        });

        const exchangePlusAnnual = await stripe.prices.create({
            product: exchangePlus.id,
            currency: 'usd',
            unit_amount: 75000,
            recurring: { interval: 'year' },
            metadata: { billing_cycle: 'annual' }
        });

        productsCreated.push({
            name: 'Exchange Plus',
            productId: exchangePlus.id,
            monthlyPriceId: exchangePlusMonthly.id,
            annualPriceId: exchangePlusAnnual.id
        });

        // Marketplace Plans
        const marketplaceBasic = await stripe.products.create({
            name: 'SWAPEX Marketplace Basic',
            description: 'List 1 vehicle for sale',
            metadata: { platform: 'marketplace', plan_id: 'marketplace_basic', tier: 'basic' }
        });

        const marketplaceBasicMonthly = await stripe.prices.create({
            product: marketplaceBasic.id,
            currency: 'usd',
            unit_amount: 4500,
            recurring: { interval: 'month' },
            metadata: { billing_cycle: 'monthly' }
        });

        const marketplaceBasicAnnual = await stripe.prices.create({
            product: marketplaceBasic.id,
            currency: 'usd',
            unit_amount: 45000,
            recurring: { interval: 'year' },
            metadata: { billing_cycle: 'annual' }
        });

        productsCreated.push({
            name: 'Marketplace Basic',
            productId: marketplaceBasic.id,
            monthlyPriceId: marketplaceBasicMonthly.id,
            annualPriceId: marketplaceBasicAnnual.id
        });

        const marketplacePlus = await stripe.products.create({
            name: 'SWAPEX Marketplace Plus',
            description: 'List up to 2 vehicles for sale with premium features',
            metadata: { platform: 'marketplace', plan_id: 'marketplace_plus', tier: 'plus' }
        });

        const marketplacePlusMonthly = await stripe.prices.create({
            product: marketplacePlus.id,
            currency: 'usd',
            unit_amount: 7500,
            recurring: { interval: 'month' },
            metadata: { billing_cycle: 'monthly' }
        });

        const marketplacePlusAnnual = await stripe.prices.create({
            product: marketplacePlus.id,
            currency: 'usd',
            unit_amount: 75000,
            recurring: { interval: 'year' },
            metadata: { billing_cycle: 'annual' }
        });

        productsCreated.push({
            name: 'Marketplace Plus',
            productId: marketplacePlus.id,
            monthlyPriceId: marketplacePlusMonthly.id,
            annualPriceId: marketplacePlusAnnual.id
        });

        // Bundle Plans
        const bundleBasic = await stripe.products.create({
            name: 'SWAPEX Bundle Basic',
            description: 'Exchange + Marketplace: 1 vehicle each platform',
            metadata: { platform: 'bundle', plan_id: 'bundle_basic', tier: 'basic' }
        });

        const bundleBasicMonthly = await stripe.prices.create({
            product: bundleBasic.id,
            currency: 'usd',
            unit_amount: 7500,
            recurring: { interval: 'month' },
            metadata: { billing_cycle: 'monthly' }
        });

        const bundleBasicAnnual = await stripe.prices.create({
            product: bundleBasic.id,
            currency: 'usd',
            unit_amount: 78000,
            recurring: { interval: 'year' },
            metadata: { billing_cycle: 'annual' }
        });

        productsCreated.push({
            name: 'Bundle Basic',
            productId: bundleBasic.id,
            monthlyPriceId: bundleBasicMonthly.id,
            annualPriceId: bundleBasicAnnual.id
        });

        const bundlePlus = await stripe.products.create({
            name: 'SWAPEX Bundle Plus',
            description: 'Exchange + Marketplace: 2 vehicles each platform',
            metadata: { platform: 'bundle', plan_id: 'bundle_plus', tier: 'plus' }
        });

        const bundlePlusMonthly = await stripe.prices.create({
            product: bundlePlus.id,
            currency: 'usd',
            unit_amount: 12500,
            recurring: { interval: 'month' },
            metadata: { billing_cycle: 'monthly' }
        });

        const bundlePlusAnnual = await stripe.prices.create({
            product: bundlePlus.id,
            currency: 'usd',
            unit_amount: 126000,
            recurring: { interval: 'year' },
            metadata: { billing_cycle: 'annual' }
        });

        productsCreated.push({
            name: 'Bundle Plus',
            productId: bundlePlus.id,
            monthlyPriceId: bundlePlusMonthly.id,
            annualPriceId: bundlePlusAnnual.id
        });

        // Update SubscriptionPlan entities in database
        for (const product of productsCreated) {
            const planId = product.name.toLowerCase().replace(/\s+/g, '_');
            const platform = product.name.includes('Bundle') ? 'bundle' : 
                           product.name.includes('Marketplace') ? 'marketplace' : 'exchange';
            const tier = product.name.includes('Plus') ? 'plus' : 'basic';
            
            const vehicleLimit = tier === 'plus' ? 2 : 1;

            await base44.asServiceRole.entities.SubscriptionPlan.create({
                plan_id: planId,
                platform,
                name: product.name,
                description: tier === 'plus' ? 'Premium features with more vehicle slots' : 'Essential features to get started',
                vehicle_limit: platform === 'bundle' ? undefined : vehicleLimit,
                exchange_vehicle_limit: platform === 'bundle' ? vehicleLimit : undefined,
                marketplace_vehicle_limit: platform === 'bundle' ? vehicleLimit : undefined,
                price_monthly: tier === 'plus' ? (platform === 'bundle' ? 125 : 75) : (platform === 'bundle' ? 75 : 45),
                price_annual: tier === 'plus' ? (platform === 'bundle' ? 1260 : 750) : (platform === 'bundle' ? 780 : 450),
                stripe_price_id_monthly: product.monthlyPriceId,
                stripe_price_id_annual: product.annualPriceId,
                features: tier === 'plus' ? [
                    `List up to ${vehicleLimit} vehicles`,
                    'VinAudit vehicle history reports',
                    'AI-powered vehicle valuation',
                    'Priority listing placement',
                    'Premium badge',
                    'Secure messaging',
                    'Digital agreements',
                    'Dedicated support'
                ] : [
                    `List ${vehicleLimit} vehicle`,
                    'VinAudit vehicle history reports',
                    'AI-powered vehicle valuation',
                    'Secure messaging',
                    'Digital agreements',
                    'Match suggestions'
                ],
                is_active: true
            });
        }

        return Response.json({
            success: true,
            message: 'All Stripe products and prices created successfully',
            products: productsCreated
        });

    } catch (error) {
        console.error('Stripe product creation error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});