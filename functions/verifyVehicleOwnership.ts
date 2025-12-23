import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin only' }, { status: 403 });
    }

    const { vehicleId, entityType, verificationData } = await req.json();
    
    const entity = entityType === 'exchange' 
      ? base44.asServiceRole.entities.Vehicle 
      : base44.asServiceRole.entities.VehicleForSale;
    
    // Get vehicle
    const vehicles = await entity.filter({ id: vehicleId });
    if (vehicles.length === 0) {
      return Response.json({ error: 'Vehicle not found' }, { status: 404 });
    }
    
    const vehicle = vehicles[0];
    let flaggedReasons = [];
    let shouldReject = false;
    let rejectionReason = '';

    // Check for salvage title
    if (verificationData.title_status === 'salvage' || 
        verificationData.title_status === 'rebuilt' || 
        verificationData.title_status === 'flood') {
      flaggedReasons.push('Salvage/Branded Title Detected');
      shouldReject = true;
      rejectionReason = `Vehicle has a ${verificationData.title_status} title. Only clean titles are accepted on this platform.`;
    }

    // Check for liens
    if (verificationData.lien_status === 'has_liens') {
      flaggedReasons.push('Outstanding Liens Detected');
      shouldReject = true;
      rejectionReason = 'Vehicle has outstanding liens. All liens must be cleared before listing.';
    }

    // Prepare update
    const updateData = {
      ownership_verification: {
        ...vehicle.ownership_verification,
        ...verificationData,
        verified_by: user.email,
        verified_at: new Date().toISOString(),
        ownership_confirmed: !shouldReject
      },
      status: shouldReject ? 'rejected' : 'active',
      flagged_reasons: flaggedReasons,
      rejection_reason: rejectionReason
    };

    await entity.update(vehicleId, updateData);

    // Send notification to vehicle owner
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: vehicle.created_by,
      subject: shouldReject 
        ? 'Vehicle Listing Rejected - CarSwap' 
        : 'Vehicle Listing Approved - CarSwap',
      body: shouldReject 
        ? `Your vehicle listing (${vehicle.year} ${vehicle.make} ${vehicle.model}) has been rejected.

Reason: ${rejectionReason}

Flagged Issues:
${flaggedReasons.map(r => `- ${r}`).join('\n')}

If you believe this is an error, please contact support with documentation proving otherwise.

Your account remains in good standing, but this listing cannot be published until issues are resolved.`
        : `Congratulations! Your vehicle listing has been approved.

Vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}
Listing ID: ${vehicle.vehicle_id || 'Pending'}

Your listing is now live and visible to potential ${entityType === 'exchange' ? 'swap partners' : 'buyers'}.

Verification badges added:
✓ Ownership Verified
✓ No Liens
✓ Clean Title

Good luck with your ${entityType === 'exchange' ? 'vehicle exchange' : 'sale'}!`
    });

    // Notify admins if rejected
    if (shouldReject) {
      // Log to audit trail
      await base44.asServiceRole.entities.AuditLog.create({
        user_email: vehicle.created_by,
        action: 'vehicle_rejected',
        entity_type: entityType === 'exchange' ? 'Vehicle' : 'VehicleForSale',
        entity_id: vehicleId,
        details: {
          reasons: flaggedReasons,
          rejection_reason: rejectionReason
        }
      });
    }

    return Response.json({ 
      success: true, 
      status: shouldReject ? 'rejected' : 'approved',
      flagged_reasons: flaggedReasons 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});