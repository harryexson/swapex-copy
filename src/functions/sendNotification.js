import { base44 } from "@/api/base44Client";

/**
 * Robust notification dispatch helper for SwapeX platform.
 * Inserts notification entity into db/storage and alerts real-time listeners.
 */
export async function sendNotification({
  recipient_email,
  user_email,
  type = "info",
  title = "Notification",
  message = "",
  link = "/Dashboard",
  related_entity_type = null,
  related_entity_id = null
}) {
  const targetEmail = recipient_email || user_email;
  if (!targetEmail) return null;

  try {
    const notification = await base44.entities.Notification.create({
      recipient_email: targetEmail,
      user_email: targetEmail,
      type,
      title,
      message,
      link,
      read: false,
      related_entity_type,
      related_entity_id,
      created_date: new Date().toISOString()
    });
    return notification;
  } catch (err) {
    console.warn("sendNotification dispatch caught:", err);
    return null;
  }
}

export default sendNotification;
