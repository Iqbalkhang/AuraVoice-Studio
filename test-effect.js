const fs = require('fs');
const { execSync } = require('child_process');

try {
  // Create a dummy 1-second raw PCM file (silence)
  const dummyPcm = Buffer.alloc(24000 * 2); // 1 sec of 24kHz 16-bit mono
  fs.writeFileSync('/tmp/test_in.pcm', dummyPcm);
  
  const filter = "-filter:a \"asetrate=24000*1.4,aresample=24000,atempo=1/1.4\"";
  console.log("Running ffmpeg...");
  execSync(`ffmpeg -y -f s16le -ar 24000 -ac 1 -i /tmp/test_in.pcm ${filter} -f s16le -ar 24000 -ac 1 /tmp/test_out.pcm`);
  console.log("Success! Output size:", fs.statSync('/tmp/test_out.pcm').size);
} catch (e) {
  console.error("FFmpeg error:", e.stdout?.toString(), e.stderr?.toString());
}
