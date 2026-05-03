import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { imageBase64 } = await request.json();

    if (!imageBase64) {
      return NextResponse.json({ success: false, error: 'No image provided' }, { status: 400 });
    }

    // Proxy the image to Uguu.se from the backend server to permanently bypass all Browser CORS limitations!
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    
    const formData = new FormData();
    formData.append('files[]', new Blob([buffer], { type: 'image/jpeg' }), 'punch-in.jpg');
    
    const uguuRes = await fetch('https://uguu.se/upload.php', {
       method: 'POST',
       body: formData
    });
    
    const responseJson = await uguuRes.json();
    
    if (responseJson.success && responseJson.files && responseJson.files.length > 0) {
       return NextResponse.json({ success: true, url: responseJson.files[0].url });
    } else {
       return NextResponse.json({ success: false, error: "Uguu upload failed" }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Upload Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
