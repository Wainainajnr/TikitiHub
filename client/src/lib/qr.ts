// src/lib/qr.ts
import QRCode from 'qrcode'

export async function generateTicketPNGDataUrl(data: {
  id: string
  event: string
  date: string
  phone: string
}) {
  const text = `${data.event} | ${data.date} | ${data.phone} | TicketID:${data.id}`
  return await QRCode.toDataURL(text)
}
