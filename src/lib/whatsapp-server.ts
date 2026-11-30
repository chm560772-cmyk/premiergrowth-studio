/**
 * Server-side WhatsApp Cloud API & Webhook bridge for 2-way ticket messaging.
 *
 * Supported providers:
 * 1. Meta WhatsApp Cloud API (official, free service replies):
 *    - WHATSAPP_CLOUD_TOKEN
 *    - WHATSAPP_PHONE_NUMBER_ID
 *    - WHATSAPP_OWNER_NUMBER (e.g. "923001234567")
 * 2. Optional custom webhook (n8n / Make.com / Evolution API):
 *    - WHATSAPP_WEBHOOK_URL
 */

export async function sendWhatsAppToOwner(
  text: string,
  metadata?: Record<string, unknown>
): Promise<string | null> {
  const token = process.env.WHATSAPP_CLOUD_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const ownerNumber = process.env.WHATSAPP_OWNER_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;

  let waMessageId: string | null = null;

  // 1. Meta WhatsApp Cloud API
  if (token && phoneNumberId && ownerNumber) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: ownerNumber.replace(/[^\d]/g, ""),
            type: "text",
            text: { preview_url: false, body: text },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        waMessageId = data?.messages?.[0]?.id ?? null;
      } else {
        const errText = await res.text();
        console.warn("[whatsapp-cloud] send failed:", res.status, errText);
      }
    } catch (err) {
      console.warn("[whatsapp-cloud] network error:", err);
    }
  }

  // 2. Optional n8n / Make.com / custom webhook
  if (webhookUrl) {
    fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, ...metadata }),
    }).catch((err) => console.warn("[whatsapp-webhook] error:", err));
  }

  return waMessageId;
}
