import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { 
      user_email, 
      type, 
      title, 
      message, 
      link,
      related_entity_type,
      related_entity_id,
      skip_preference_check = false
    } = await req.json();

    if (!user_email || !type || !title || !message) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check user preferences unless skipped
    let shouldSendEmail = true;
    if (!skip_preference_check) {
      const preferences = await base44.asServiceRole.entities.NotificationPreference.filter({
        user_email: user_email
      });

      if (preferences.length > 0) {
        const pref = preferences[0];
        
        // Check if email notifications are enabled
        if (!pref.email_notifications) {
          shouldSendEmail = false;
        }

        // Check specific notification type preference
        const typePreferenceMap = {
          'new_offer': 'new_offer_received',
          'new_message': 'new_message_received',
          'subscription_expiring': 'subscription_expiring',
          'subscription_expired': 'subscription_expired',
          'wishlist_match': 'wishlist_match',
          'offer_status': 'offer_status_update',
          'agreement_update': 'agreement_updates'
        };

        const prefKey = typePreferenceMap[type];
        if (prefKey && pref[prefKey] === false) {
          // User has disabled this notification type - don't create or send
          return Response.json({ 
            success: true, 
            skipped: true, 
            reason: 'User preference disabled' 
          });
        }
      }
    }

    // Create in-app notification
    const notification = await base44.asServiceRole.entities.Notification.create({
      user_email,
      type,
      title,
      message,
      link,
      read: false,
      email_sent: false,
      related_entity_type,
      related_entity_id
    });

    // Send email notification if enabled
    if (shouldSendEmail) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user_email,
          subject: title,
          body: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 30px; text-align: center;">
                <h1 style="color: #f59e0b; margin: 0;">CarSwap</h1>
              </div>
              <div style="padding: 30px; background: #f8fafc;">
                <h2 style="color: #1e293b; margin-bottom: 15px;">${title}</h2>
                <p style="color: #475569; font-size: 16px; line-height: 1.6;">${message}</p>
                ${link ? `
                  <a href="${link}" style="display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin-top: 20px;">
                    View Details
                  </a>
                ` : ''}
              </div>
              <div style="padding: 20px; text-align: center; color: #94a3b8; font-size: 12px;">
                <p>You received this email because you have notifications enabled on CarSwap.</p>
                <p>To manage your notification preferences, visit your account settings.</p>
              </div>
            </div>
          `
        });

        // Update notification to mark email as sent
        await base44.asServiceRole.entities.Notification.update(notification.id, {
          email_sent: true
        });
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
      }
    }

    return Response.json({ 
      success: true, 
      notification_id: notification.id,
      email_sent: shouldSendEmail
    });

  } catch (error) {
    console.error('Notification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});