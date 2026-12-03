const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// The line is: voiceConfig: { prebuiltVoiceConfig: { voiceName: s.voice } }
// We can add a fallback helper function.
const fallbackFn = `
const VALID_VOICES = ['Aoede', 'Puck', 'Charon', 'Kore', 'Fenrir', 'Leto'];
function getValidVoice(v) {
  if (VALID_VOICES.includes(v)) return v;
  // map old voices or just fallback
  if (v === 'Zephyr') return 'Aoede';
  return 'Aoede';
}
`;

code = code.replace('async function startServer() {', fallbackFn + '\nasync function startServer() {');

code = code.replace(
  'voiceConfig: { prebuiltVoiceConfig: { voiceName: s.voice } }',
  'voiceConfig: { prebuiltVoiceConfig: { voiceName: getValidVoice(s.voice) } }'
);

code = code.replace(
  'voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } }',
  'voiceConfig: { prebuiltVoiceConfig: { voiceName: getValidVoice(voice) } }'
);

fs.writeFileSync('server.ts', code);
