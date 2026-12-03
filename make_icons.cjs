const { Jimp } = require('jimp');

async function makeIcons() {
  const icon192 = new Jimp({ width: 192, height: 192, color: '#3B82F6' });
  await icon192.write('public/icon-192.png');
  
  const icon512 = new Jimp({ width: 512, height: 512, color: '#3B82F6' });
  await icon512.write('public/icon-512.png');
  console.log('Icons generated');
}

makeIcons().catch(console.error);
