import { NextResponse } from 'next/server';
import twilio from 'twilio';

// Use environment variables for these sensitive values
const accountSid = process.env.TWILIO_ACCOUNT_SID || '';
const authToken = process.env.TWILIO_AUTH_TOKEN || '';
const twilioWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886'; 
const targetWhatsAppNumber = process.env.TARGET_WHATSAPP_NUMBER || 'whatsapp:+919336237373';

export async function POST(request: Request) {
  try {
    const { count, timestamp } = await request.json();

    if (!accountSid || !authToken) {
      return NextResponse.json(
        { success: false, message: 'Twilio credentials missing. Falling back to wa.me link on client.', fallback: true },
        { status: 500 }
      );
    }

    const client = twilio(accountSid, authToken);
    const dateStr = new Date(timestamp).toLocaleString();
    
    const messageBody = `*Live Student Count Update*\nTime: ${dateStr}\nTotal Students Detected: ${count}`;

    const message = await client.messages.create({
      body: messageBody,
      from: twilioWhatsAppNumber,
      to: `whatsapp:${targetWhatsAppNumber.replace('whatsapp:', '')}`,
    });

    return NextResponse.json({ success: true, messageId: message.sid });
  } catch (error: any) {
    console.error('Error sending WhatsApp message:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
