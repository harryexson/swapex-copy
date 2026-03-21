import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { make, model, year, mileage, condition, vin, fuelType, transmission, bodyType } = await req.json();

        if (!make || !model || !year || !mileage) {
            return Response.json({ error: 'Missing required fields: make, model, year, mileage' }, { status: 400 });
        }

        // Build detailed prompt for AI valuation
        const prompt = `You are an expert automotive appraiser. Analyze this vehicle and provide a detailed valuation:

Vehicle Details:
- Make: ${make}
- Model: ${model}
- Year: ${year}
- Mileage: ${mileage.toLocaleString()} miles
- Condition: ${condition || 'Not specified'}
- Fuel Type: ${fuelType || 'Not specified'}
- Transmission: ${transmission || 'Not specified'}
- Body Type: ${bodyType || 'Not specified'}
${vin ? `- VIN: ${vin}` : ''}

Based on current market data (as of late 2024/early 2025), provide:
1. A fair market value range (low to high)
2. Private party sale value
3. Trade-in value estimate
4. Fair swap/exchange value
5. Key factors affecting the valuation
6. Market demand assessment (low/moderate/high)
7. Depreciation outlook

Consider factors like:
- Current market conditions and demand for this make/model
- Typical depreciation for this vehicle type
- Condition impact on value
- Mileage compared to average for the year
- Regional market variations
- Any known issues or strengths for this model year`;

        const valuation = await base44.integrations.Core.InvokeLLM({
            prompt,
            response_json_schema: {
                type: "object",
                properties: {
                    fairMarketValue: {
                        type: "object",
                        properties: {
                            low: { type: "number" },
                            high: { type: "number" },
                            average: { type: "number" }
                        }
                    },
                    privatePartySale: {
                        type: "object",
                        properties: {
                            low: { type: "number" },
                            high: { type: "number" }
                        }
                    },
                    tradeInValue: {
                        type: "object",
                        properties: {
                            low: { type: "number" },
                            high: { type: "number" }
                        }
                    },
                    swapExchangeValue: {
                        type: "object",
                        properties: {
                            low: { type: "number" },
                            high: { type: "number" },
                            recommended: { type: "number" }
                        }
                    },
                    marketDemand: {
                        type: "string",
                        enum: ["low", "moderate", "high"]
                    },
                    depreciationOutlook: {
                        type: "string"
                    },
                    keyFactors: {
                        type: "array",
                        items: { type: "string" }
                    },
                    conditionAdjustment: {
                        type: "string"
                    },
                    mileageAssessment: {
                        type: "string"
                    },
                    summary: {
                        type: "string"
                    },
                    confidenceLevel: {
                        type: "string",
                        enum: ["low", "moderate", "high"]
                    }
                }
            }
        });

        return Response.json({
            success: true,
            valuation,
            vehicle: { make, model, year, mileage, condition }
        });

    } catch (error) {
        console.error('Valuation error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});