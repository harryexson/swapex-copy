import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all active subscriptions
    const subscriptions = await base44.asServiceRole.entities.Subscription.filter({
      status: 'active'
    });

    const now = new Date();
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const oneDayFromNow = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);

    let notificationsSent = 0;

    for (const sub of subscriptions) {
      if (!sub.current_period_end) continue;

      const endDate = new Date(sub.current_period_end);

      // Check if expiring in 3 days (send warning)
      if (endDate <= threeDaysFromNow && endDate > oneDayFromNow) {
        const daysLeft = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
        
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email: sub.user_email,
          type: 'subscription_expiring',
          title: 'Subscription Expiring Soon',
          message: `Your ${sub.platform} subscription will expire in ${daysLeft} days. Renew now to keep your listings active.`,
          link: sub.platform === 'exchange' ? '/Membership' : '/MarketplaceMembership',
          related_entity_type: 'Subscription',
          related_entity_id: sub.id
        });
        notificationsSent++;
      }

      // Check if expiring in 1 day (urgent warning)
      if (endDate <= oneDayFromNow && endDate > now) {
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email: sub.user_email,
          type: 'subscription_expiring',
          title: 'Subscription Expires Tomorrow!',
          message: `Your ${sub.platform} subscription expires tomorrow. Renew now to avoid losing access.`,
          link: sub.platform === 'exchange' ? '/Membership' : '/MarketplaceMembership',
          related_entity_type: 'Subscription',
          related_entity_id: sub.id
        });
        notificationsSent++;
      }
    }

    // Check for expired subscriptions that need notification
    const expiredSubs = await base44.asServiceRole.entities.Subscription.filter({
      status: 'cancelled'
    });

    for (const sub of expiredSubs) {
      if (!sub.current_period_end) continue;
      
      const endDate = new Date(sub.current_period_end);
      const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      // Only notify if expired within the last hour (to avoid duplicate notifications)
      if (endDate >= hourAgo && endDate <= now) {
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email: sub.user_email,
          type: 'subscription_expired',
          title: 'Subscription Has Expired',
          message: `Your ${sub.platform} subscription has expired. Resubscribe to continue using premium features.`,
          link: sub.platform === 'exchange' ? '/Membership' : '/MarketplaceMembership',
          related_entity_type: 'Subscription',
          related_entity_id: sub.id
        });
        notificationsSent++;
      }
    }

    return Response.json({ 
      success: true, 
      notifications_sent: notificationsSent 
    });

  } catch (error) {
    console.error('Subscription check error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});