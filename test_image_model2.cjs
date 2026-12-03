const { GoogleGenAI } = require("@google/genai");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function run() {
  try {
    const response = await ai.models.generateContent({
      model: "imagen-3.0-generate-002",
      contents: "A beautiful mountain landscape",
    });
    console.log("Success imagen-3.0-generate-002 with generateContent");
  } catch (e) {
    console.error("imagen-3.0-generate-002 failed:", e.message);
  }
}
run();
