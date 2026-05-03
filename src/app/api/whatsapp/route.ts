import { NextResponse } from 'next/server';
import twilio from 'twilio';

export async function POST(request: Request) {
  try {
    const accountSid = process.env.TWILIO_ACCOUNT_SID || '';
    const authToken = process.env.TWILIO_AUTH_TOKEN || '';
    const twilioWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886'; 
    const targetWhatsAppNumber = process.env.TARGET_WHATSAPP_NUMBER || 'whatsapp:+919336237373';

    const { count, timestamp, customMessage, imageBase64, imageUrl } = await request.json();

    if (!accountSid || !authToken || accountSid.includes('your_') || authToken.includes('your_')) {
      console.warn("TWILIO WARNING: Secrets missing or invalid in .env!");
      return NextResponse.json(
        { success: false, message: 'Twilio credentials missing or invalid.', fallback: true },
        { status: 500 }
      );
    }

    const client = twilio(accountSid, authToken);
    const dateStr = new Date(timestamp).toLocaleString();
    const messageBody = customMessage || `*Live Update*\nTime: ${dateStr}\nTotal Detected: ${count}`;

    let mediaUrlObj = imageUrl ? { mediaUrl: [imageUrl] } : {};
    
    // If a base64 image is passed, we upload it to a free public CDN (Uguu) rapidly so Twilio can access it
    if (imageBase64) {
      try {
        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        const formData = new FormData();
        formData.append('files[]', new Blob([buffer], { type: 'image/jpeg' }), 'snapshot.jpg');
        
        const uguuRes = await fetch('https://uguu.se/upload.php', {
           method: 'POST',
           body: formData
        });
        
        const responseJson = await uguuRes.json();
        if (responseJson.success && responseJson.files && responseJson.files.length > 0) {
           // Provide the public image to Twilio
           mediaUrlObj = { mediaUrl: [responseJson.files[0].url] };
        }
      } catch (e) {
        console.error("Failed to host image for Twilio: ", e);
      }
    }

    const message = await client.messages.create({
      body: messageBody,
      from: twilioWhatsAppNumber,
      to: `whatsapp:${targetWhatsAppNumber.replace('whatsapp:', '')}`,
      ...mediaUrlObj
    });

    return NextResponse.json({ success: true, messageId: message.sid });
  } catch (error: any) {
    console.error('Error sending WhatsApp message:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
