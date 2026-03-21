import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

const VINAUDIT_API_KEY = Deno.env.get("VINAUDIT_API_KEY");

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { vin, reportType } = await req.json();

        if (!vin) {
            return Response.json({ error: 'VIN is required' }, { status: 400 });
        }

        if (!VINAUDIT_API_KEY) {
            return Response.json({ error: 'VinAudit API not configured' }, { status: 500 });
        }

        // Validate VIN format (17 characters)
        if (vin.length !== 17) {
            return Response.json({ error: 'Invalid VIN format. VIN must be 17 characters.' }, { status: 400 });
        }

        const results = {};

        // Get vehicle specifications
        const specsUrl = `https://api.vinaudit.com/specifications.php?key=${VINAUDIT_API_KEY}&vin=${vin}&format=json`;
        const specsResponse = await fetch(specsUrl);
        const specsData = await specsResponse.json();
        
        if (specsData.success) {
            results.specifications = specsData.attributes;
        }

        // Get market value
        const valueUrl = `https://api.vinaudit.com/marketvalue.php?key=${VINAUDIT_API_KEY}&vin=${vin}&format=json&period=90&mileage=average`;
        const valueResponse = await fetch(valueUrl);
        const valueData = await valueResponse.json();
        
        if (valueData.success) {
            results.marketValue = {
                mean: valueData.mean,
                below: valueData.below,
                above: valueData.above,
                count: valueData.count,
                period: valueData.period
            };
        }

        // Get full vehicle history report if requested
        if (reportType === 'full') {
            const historyUrl = `https://api.vinaudit.com/query.php?key=${VINAUDIT_API_KEY}&vin=${vin}&format=json`;
            const historyResponse = await fetch(historyUrl);
            const historyData = await historyResponse.json();
            
            if (historyData.success !== false) {
                results.history = {
                    titleRecords: historyData.titles || [],
                    accidents: historyData.accidents || [],
                    salvage: historyData.salvage || [],
                    theft: historyData.thefts || [],
                    recalls: historyData.recalls || [],
                    warrantyRecalls: historyData.warranty_recalls || [],
                    odometer: historyData.odometer || [],
                    liens: historyData.liens || []
                };
                
                // Calculate risk indicators
                results.riskIndicators = {
                    hasAccidents: (historyData.accidents || []).length > 0,
                    hasSalvageTitle: (historyData.salvage || []).length > 0,
                    hasTheftRecord: (historyData.thefts || []).length > 0,
                    hasOpenRecalls: (historyData.recalls || []).filter(r => !r.resolved).length > 0,
                    hasLiens: (historyData.liens || []).length > 0,
                    odometerIssues: (historyData.odometer || []).some(o => o.problem)
                };
            }
        }

        return Response.json({
            success: true,
            vin,
            ...results
        });

    } catch (error) {
        console.error('VinAudit error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});