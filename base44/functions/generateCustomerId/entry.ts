import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { platform } = await req.json();
    
    // Generate unique customer ID
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    const prefix = platform === 'exchange' ? 'CEX' : 'CMP';
    const customerId = `${prefix}-${timestamp}${random}`;

    return Response.json({ customer_id: customerId });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});