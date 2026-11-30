/**
 * WhatsApp Ticket Configuration — premiergrowth.studio
 *
 * Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env (or Netlify Environment Variables)
 * using international format WITHOUT '+' or spaces (e.g. "923001234567" for Pakistan).
 */
export const WHATSAPP_NUMBER =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ||
  "923110368003";

export interface TicketPayload {
  ticketId: string;
  name: string;
  company?: string;
  email: string;
  service: string;
  message: string;
}

export function buildWhatsAppTicketUrl(payload: TicketPayload): string {
  const lines = [
    `🎫 *NEW PROJECT TICKET: #${payload.ticketId}*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `👤 *Name:* ${payload.name}`,
    payload.company ? `🏢 *Company:* ${payload.company}` : null,
    `📧 *Email:* ${payload.email}`,
    `🛠 *Service:* ${payload.service}`,
    `📝 *Project Details:*`,
    payload.message.trim(),
    `━━━━━━━━━━━━━━━━━━━━`,
    `🌐 Sent from premiergrowth.studio`,
  ].filter(Boolean);

  const text = lines.join("\n");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
