const fs = require('fs');
const https = require('https');
const path = require('path');

const modelsDir = path.join(__dirname, 'public', 'models');
if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true });
}

const baseUrl = 'https://raw.githubusercontent.com/vladmandic/face-api/master/model/';
const files = [
  'ssd_mobilenet_v1_model-weights_manifest.json',
  'ssd_mobilenet_v1_model.shard1',
  'ssd_mobilenet_v1_model.shard2',
  'ssd_mobilenet_v1_model.json',
  'face_landmark_68_model-weights_manifest.json',
  'face_landmark_68_model.shard1',
  'face_landmark_68_model.json',
  'face_recognition_model-weights_manifest.json',
  'face_recognition_model.shard1',
  'face_recognition_model.shard2',
  'face_recognition_model.json'
];

async function downloadFile(filename) {
  const fileUrl = baseUrl + filename;
  const filePath = path.join(modelsDir, filename);
  
  if (fs.existsSync(filePath)) {
    console.log(`File ${filename} already exists.`);
    return;
  }

  console.log(`Downloading ${filename}...`);
  return new Promise((resolve, reject) => {
    https.get(fileUrl, (response) => {
      if (response.statusCode === 200) {
        const file = fs.createWriteStream(filePath);
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`Downloaded ${filename}`);
          resolve();
        });
      } else {
        reject(new Error(`Failed to download ${filename}: ${response.statusCode}`));
      }
    }).on('error', (err) => {
      fs.unlink(filePath, () => {});
      reject(err);
    });
  });
}

async function main() {
  for (const file of files) {
    try {
      await downloadFile(file);
    } catch (e) {
      console.error(e);
    }
  }
}

main();
