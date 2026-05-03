import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const datasetDir = path.join(process.cwd(), 'public', 'dataset');
    
    // Create base dir if not exists
    if (!fs.existsSync(datasetDir)) {
      fs.mkdirSync(datasetDir, { recursive: true });
      return NextResponse.json({ success: true, data: [] });
    }

    const people = fs.readdirSync(datasetDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory());

    const result = [];

    for (const personDir of people) {
      const parts = personDir.name.split('__');
      const name = parts[0];
      const designation = parts.length > 1 ? parts[1] : 'N/A';
      
      const imagesPath = path.join(datasetDir, personDir.name);
      
      const images = fs.readdirSync(imagesPath)
        .filter(file => file.match(/\.(jpg|jpeg|png|webp)$/i))
        .map(file => `/dataset/${encodeURIComponent(personDir.name)}/${file}`);
        
      if (images.length > 0) {
        result.push({
          name,
          designation,
          id: personDir.name,
          images
        });
      }
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Dataset API Error:", error);
    return NextResponse.json({ success: false, error: "Failed to read dataset directory", data: [] }, { status: 500 });
  }
}
