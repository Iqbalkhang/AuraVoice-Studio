const { GoogleGenAI } = require("@google/genai");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function run() {
  const models = ["gemini-3.1-flash-lite-image", "gemini-3.1-flash-image-preview", "gemini-3-pro-image", "gemini-2.5-flash-image"];
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model: model,
        contents: "A red ball",
      });
      console.log("Success", model);
      return;
    } catch (e) {
      console.error(model, "failed:", e.message);
    }
  }
}
run();
