const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  'console.error("Image Generation Error:", error);',
  `console.error("Image Generation Error:", error);
      let errorMessage = error.message || "An unexpected error occurred";
      try {
        const parsed = JSON.parse(errorMessage);
        if (parsed.error && parsed.error.message) {
          errorMessage = parsed.error.message;
        }
      } catch (e) {
        // Not JSON, ignore
      }
      if (errorMessage.includes("Quota exceeded") || errorMessage.includes("429")) {
        errorMessage = "Image Generation quota exceeded on the Free Tier for this project. Please check your Gemini API billing details.";
      }`
);

code = code.replace(
  'console.error("Image Editing Error:", error);',
  `console.error("Image Editing Error:", error);
      let errorMessage = error.message || "An unexpected error occurred";
      try {
        const parsed = JSON.parse(errorMessage);
        if (parsed.error && parsed.error.message) {
          errorMessage = parsed.error.message;
        }
      } catch (e) {
        // Not JSON, ignore
      }
      if (errorMessage.includes("Quota exceeded") || errorMessage.includes("429")) {
        errorMessage = "Image Generation quota exceeded on the Free Tier for this project. Please check your Gemini API billing details.";
      }`
);

fs.writeFileSync('server.ts', code);
