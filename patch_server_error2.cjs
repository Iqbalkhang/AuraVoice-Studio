const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// The replacement replaced console.error but the next line is res.status(500).json({ error: error.message... })
// Let's do a simple regex or string replace.
code = code.replace(
  /res\.status\(500\)\.json\(\{ error: error\.message \|\| "An unexpected error occurred" \}\);/g,
  'res.status(500).json({ error: errorMessage });'
);

fs.writeFileSync('server.ts', code);
