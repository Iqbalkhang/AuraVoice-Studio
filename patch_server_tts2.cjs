const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  'prebuiltVoiceConfig: { voiceName: voice || "Kore" }',
  'prebuiltVoiceConfig: { voiceName: getValidVoice(voice) }'
);

fs.writeFileSync('server.ts', code);
