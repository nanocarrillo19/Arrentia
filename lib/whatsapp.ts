import twilio from "twilio";

function getClient() {
  return twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

export async function sendWhatsApp(to: string, message: string) {
  if (!process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID === "your_account_sid") {
    console.log(`[WhatsApp simulado] Para: ${to}\nMensaje: ${message}`);
    return { success: true, simulated: true };
  }

  try {
    const client = getClient();
    const result = await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM!,
      to: to.startsWith("whatsapp:") ? to : `whatsapp:${to}`,
      body: message,
    });
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error("Error enviando WhatsApp:", error);
    return { success: false, error };
  }
}

export function formatRentReminder(
  tenantName: string,
  propertyName: string,
  amount: number,
  dueDate: Date,
  currency = "MXN"
) {
  const dateStr = dueDate.toLocaleDateString("es-MX", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return `🏢 *Recordatorio de Pago - Arrentia*\n\nHola ${tenantName},\n\nTe recordamos que tu pago de renta está próximo:\n\n📍 *Local:* ${propertyName}\n💰 *Monto:* $${amount.toLocaleString("es-MX")} ${currency}\n📅 *Fecha límite:* ${dateStr}\n\nPor favor realiza tu pago a tiempo. ¡Gracias!`;
}

export function formatOwnerReminder(
  tenantName: string,
  propertyName: string,
  amount: number,
  dueDate: Date,
  currency = "MXN"
) {
  const dateStr = dueDate.toLocaleDateString("es-MX", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return `💼 *Arrentia - Cobro Próximo*\n\n📍 *Propiedad:* ${propertyName}\n👤 *Inquilino:* ${tenantName}\n💰 *Monto:* $${amount.toLocaleString("es-MX")} ${currency}\n📅 *Fecha:* ${dateStr}`;
}

export function formatContractExpiryReminder(
  tenantName: string,
  propertyName: string,
  endDate: Date,
  daysLeft: number
) {
  const dateStr = endDate.toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return `⚠️ *Arrentia - Contrato por Vencer*\n\n📍 *Propiedad:* ${propertyName}\n👤 *Inquilino:* ${tenantName}\n📅 *Vence:* ${dateStr}\n⏰ *Días restantes:* ${daysLeft}\n\nEs momento de renovar o gestionar el contrato.`;
}
