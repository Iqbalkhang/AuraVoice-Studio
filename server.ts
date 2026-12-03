import express from "express";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";

const execAsync = promisify(exec);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});


const VALID_VOICES = ['Aoede', 'Puck', 'Charon', 'Kore', 'Fenrir', 'Leto'];
function getValidVoice(v?: string) {
  if (v && VALID_VOICES.includes(v)) return v;
  if (v === 'Zephyr') return 'Aoede';
  return 'Aoede';
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function parseCleanErrorMessage(raw: string): string {
  if (!raw) return "An unexpected error occurred";
  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw);
      return parsed.error?.message || raw;
    } catch {
      return raw;
    }
  }
  return raw;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Optional password gate for public deploys (set APP_PASSWORD env var).
  // When set, every route requires HTTP Basic Auth with that password.
  // Local use without the var is unchanged.
  const APP_PASSWORD = process.env.APP_PASSWORD;
  if (APP_PASSWORD) {
    app.use((req, res, next) => {
      if (req.path === "/health") return next();
      const auth = req.headers.authorization || "";
      const token = auth.startsWith("Basic ") ? auth.slice(6) : "";
      const supplied = Buffer.from(token, "base64").toString().split(":").pop() || "";
      if (supplied === APP_PASSWORD) return next();
      res.setHeader("WWW-Authenticate", 'Basic realm="AuraVoice"');
      return res.status(401).send("Login required");
    });
  }

  app.use(express.json({ limit: '50mb' }));

  // Health endpoint (public — used by hosting health checks, bypasses the password gate)
  app.get("/health", (req, res) => res.json({ ok: true }));

  // API route for Audio Conversion (WAV to MP3/AAC)
  app.post("/api/convert-audio", async (req, res) => {
    const fileId = crypto.randomUUID();
    const inputPath = `/tmp/${fileId}.wav`;
    const outputPath = `/tmp/${fileId}.${req.body?.format === 'aac' ? 'aac' : 'mp3'}`;

    try {
      const { audioData, format } = req.body;
      if (!audioData || !format) {
        return res.status(400).json({ error: "Missing audioData or format" });
      }

      if (!['mp3', 'aac'].includes(format)) {
        return res.status(400).json({ error: "Unsupported format" });
      }

      const buffer = Buffer.from(audioData, 'base64');
      if (buffer.length < 44) {
        return res.status(400).json({ error: "Audio buffer is empty or invalid" });
      }

      fs.writeFileSync(inputPath, buffer);
      await execAsync(`ffmpeg -y -i "${inputPath}" -b:a 192k "${outputPath}"`);

      const outputBuffer = fs.readFileSync(outputPath);
      const outputBase64 = outputBuffer.toString('base64');

      res.json({ audio: outputBase64, format });
    } catch (error: any) {
      console.error("Conversion Error:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred during conversion" });
    } finally {
      try { if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath); } catch {}
      try { if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath); } catch {}
    }
  });

  // API route for Voice Effects
  app.post("/api/voice-effect", async (req, res) => {
    const fileId = crypto.randomUUID();
    const inputPath = `/tmp/${fileId}_in.pcm`;
    const outputPath = `/tmp/${fileId}_out.pcm`;

    try {
      const { audioData, effect } = req.body;
      if (!audioData || !effect) {
        return res.status(400).json({ error: "Missing audioData or effect" });
      }

      const buffer = Buffer.from(audioData, 'base64');
      if (buffer.length < 2) {
        return res.status(400).json({ error: "Audio data is too short" });
      }

      let filter = "";
      switch (effect) {
        case 'chipmunk':
          filter = `-filter:a "asetrate=24000*1.4,aresample=24000,atempo=1/1.4"`;
          break;
        case 'child':
          filter = `-filter:a "asetrate=24000*1.25,aresample=24000,atempo=1/1.25"`;
          break;
        case 'little_girl':
          filter = `-filter:a "asetrate=24000*1.3,aresample=24000,atempo=1/1.3"`;
          break;
        case 'little_boy':
          filter = `-filter:a "asetrate=24000*1.2,aresample=24000,atempo=1/1.2"`;
          break;
        case 'teenager_girl':
          filter = `-filter:a "asetrate=24000*1.1,aresample=24000,atempo=1/1.1"`;
          break;
        case 'teenager_boy':
          filter = `-filter:a "asetrate=24000*0.9,aresample=24000,atempo=1/0.9"`;
          break;
        case 'young_female':
          filter = `-filter:a "asetrate=24000*1.08,aresample=24000,atempo=1/1.08"`;
          break;
        case 'young_male':
          filter = `-filter:a "asetrate=24000*1.04,aresample=24000,atempo=1/1.04"`;
          break;
        case 'old_man':
          filter = `-filter:a "asetrate=24000*0.85,aresample=24000,atempo=1/0.85,vibrato=f=4:d=0.2"`;
          break;
        case 'monster':
          filter = `-filter:a "asetrate=24000*0.7,aresample=24000,atempo=1/0.7"`;
          break;
        case 'robot':
          filter = `-filter:a "tremolo=f=50:d=1"`;
          break;
        case 'alien':
          filter = `-filter:a "flanger=delay=5:depth=10:regen=50:width=71:speed=2"`;
          break;
        case 'cave':
          filter = `-filter:a "aecho=0.8:0.9:1000:0.3"`;
          break;
        case 'radio':
          filter = `-filter:a "highpass=f=300,lowpass=f=3000"`;
          break;
        default:
          return res.json({ audio: audioData });
      }

      // Ensure even byte count for s16le
      const alignedBuffer = buffer.length % 2 === 0 ? buffer : buffer.subarray(0, buffer.length - 1);
      fs.writeFileSync(inputPath, alignedBuffer);

      await execAsync(`ffmpeg -y -f s16le -ar 24000 -ac 1 -i "${inputPath}" ${filter} -f s16le -ar 24000 -ac 1 "${outputPath}"`);

      const outputBuffer = fs.readFileSync(outputPath);
      const outputBase64 = outputBuffer.toString('base64');

      res.json({ audio: outputBase64 });
    } catch (error: any) {
      console.error("Voice Effect Error:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred applying effect" });
    } finally {
      try { if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath); } catch {}
      try { if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath); } catch {}
    }
  });

  // API route for Image Generation
  app.post("/api/generate-image", async (req, res) => {
    try {
      const { prompt, aspectRatio = "1:1", resolution = "1K" } = req.body;
      if (!prompt || !prompt.trim()) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const imageModels = ['gemini-3.1-flash-image', 'gemini-3.1-flash-lite-image'];
      let lastErr: any = null;

      for (const modelName of imageModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: {
              parts: [{ text: prompt }]
            },
            config: {
              imageConfig: {
                aspectRatio: aspectRatio,
                imageSize: resolution
              }
            }
          });

          for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData?.data) {
              const base64EncodeString = part.inlineData.data;
              const mimeType = part.inlineData.mimeType || "image/png";
              return res.json({ image: `data:${mimeType};base64,${base64EncodeString}` });
            }
          }
        } catch (err: any) {
          lastErr = err;
          console.warn(`Image generation failed on ${modelName}:`, err?.message || err);
        }
      }

      const rawMsg = lastErr?.message || "Failed to generate image";
      let errorMessage = parseCleanErrorMessage(rawMsg);
      if (errorMessage.includes("Quota exceeded") || errorMessage.includes("429")) {
        errorMessage = "Image Generation quota exceeded on the Free Tier for this project. Please check your Gemini API billing details.";
      }
      res.status(500).json({ error: errorMessage });
    } catch (error: any) {
      console.error("Image Generation Error:", error);
      res.status(500).json({ error: parseCleanErrorMessage(error.message) });
    }
  });

  // API route for Image Editing
  app.post("/api/edit-image", async (req, res) => {
    try {
      const { prompt, imageBase64, mimeType } = req.body;
      if (!prompt || !imageBase64) {
        return res.status(400).json({ error: "Prompt and Image Data are required" });
      }

      const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      const actualMime = imageBase64.includes('data:') ? imageBase64.split(';')[0].split(':')[1] : (mimeType || 'image/jpeg');

      const imageModels = ['gemini-3.1-flash-image', 'gemini-3.1-flash-lite-image'];
      let lastErr: any = null;

      for (const modelName of imageModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: {
              parts: [
                {
                  inlineData: {
                    data: base64Data,
                    mimeType: actualMime,
                  }
                },
                {
                  text: prompt
                }
              ]
            }
          });

          for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData?.data) {
              const base64EncodeString = part.inlineData.data;
              const outMime = part.inlineData.mimeType || "image/png";
              return res.json({ image: `data:${outMime};base64,${base64EncodeString}` });
            }
          }
        } catch (err: any) {
          lastErr = err;
          console.warn(`Image edit failed on ${modelName}:`, err?.message || err);
        }
      }

      const rawMsg = lastErr?.message || "Failed to edit image";
      let errorMessage = parseCleanErrorMessage(rawMsg);
      if (errorMessage.includes("Quota exceeded") || errorMessage.includes("429")) {
        errorMessage = "Image Generation quota exceeded on the Free Tier for this project. Please check your Gemini API billing details.";
      }
      res.status(500).json({ error: errorMessage });
    } catch (error: any) {
      console.error("Image Edit Error:", error);
      res.status(500).json({ error: parseCleanErrorMessage(error.message) });
    }
  });

  // API route for Script Generation
  app.post("/api/generate-script", async (req, res) => {
    try {
      const { topic, speaker1, speaker2, language, isMultiSpeaker } = req.body;
      
      if (!topic || !topic.trim()) {
        return res.status(400).json({ error: "Topic is required" });
      }

      const s1 = (speaker1 || "Speaker 1").trim();
      const s2 = (speaker2 || "Speaker 2").trim();

      let prompt = "";
      if (isMultiSpeaker) {
        prompt = `Write an engaging, back-and-forth podcast script about the following topic: "${topic}".
The two hosts are named ${s1} and ${s2}.
The language of the podcast should be ${language}.
Format the output strictly as a dialogue script with the speaker names exactly as provided, like this:
${s1}: [Dialogue]
${s2}: [Dialogue]
Keep it relatively short (around 150-250 words total) so it's punchy and fun. Do not include any sound effect directions, emotional tags, or parentheticals (like (laughs) or (sighs)), ONLY the spoken text.`;
      } else {
        prompt = `Write an engaging, continuous monologue or speech about the following topic: "${topic}".
The language of the speech should be ${language}.
Format the output purely as the spoken text.
Keep it relatively short (around 100-200 words total) so it's punchy and interesting. Do not include any sound effect directions, emotional tags, or parentheticals (like (laughs) or (sighs)), ONLY the spoken text. Do not include a speaker name prefix.`;
      }

      const scriptModels = ["gemini-3.8-flash", "gemini-3.1-flash-lite"];
      let lastError: any = null;

      for (const modelName of scriptModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
          });

          if (response.text?.trim()) {
            return res.json({ script: response.text.trim(), modelUsed: modelName });
          }
        } catch (err: any) {
          lastError = err;
          console.warn(`Script generation failed with ${modelName}:`, err?.message || err);
        }
      }

      let errorMessage = parseCleanErrorMessage(lastError?.message || "Failed to generate script");
      if (typeof errorMessage === 'string' && (errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED'))) {
        errorMessage = "API Rate Limit Exceeded: You have reached the quota limit for the AI model. Please wait a few seconds and try again.";
      }
      res.status(500).json({ error: errorMessage });
    } catch (error: any) {
      console.error("Script Generation Error:", error);
      res.status(500).json({ error: parseCleanErrorMessage(error.message) });
    }
  });

  // Helper function to extract PCM audio from base64 WAV or raw PCM
  function extractPCMFromWavOrRaw(base64Data: string): string {
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length > 44 && buffer.toString('utf8', 0, 4) === 'RIFF') {
      let offset = 12;
      while (offset < buffer.length - 8) {
        const chunkId = buffer.toString('utf8', offset, offset + 4);
        const chunkSize = buffer.readUInt32LE(offset + 4);
        if (chunkId === 'data') {
          const end = Math.min(offset + 8 + chunkSize, buffer.length);
          const slice = buffer.subarray(offset + 8, end);
          const aligned = slice.length % 2 === 0 ? slice : slice.subarray(0, slice.length - 1);
          return aligned.toString('base64');
        }
        offset += 8 + chunkSize + (chunkSize % 2);
      }
    }
    const aligned = buffer.length % 2 === 0 ? buffer : buffer.subarray(0, buffer.length - 1);
    return aligned.toString('base64');
  }

  // API route for TTS
  app.post("/api/tts", async (req, res) => {
    try {
      const { text, voice, isMultiSpeaker, speakers } = req.body;
      
      if (!text || !text.trim()) {
        return res.status(400).json({ error: "Text is required" });
      }

      let speechConfig: any = {};
      let contents: any[] = [];
      let modelsToTry: string[] = [];

      if (isMultiSpeaker && speakers && speakers.length >= 2) {
        const s1Name = (speakers[0].name?.trim()) || "Speaker 1";
        const s2Name = (speakers[1].name?.trim()) || "Speaker 2";
        const s1Voice = getValidVoice(speakers[0].voice);
        const s2Voice = getValidVoice(speakers[1].voice);

        speechConfig = {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              { speaker: s1Name, voiceConfig: { prebuiltVoiceConfig: { voiceName: s1Voice } } },
              { speaker: s2Name, voiceConfig: { prebuiltVoiceConfig: { voiceName: s2Voice } } }
            ]
          }
        };

        // Parse text into dialogue parts with speechMetadata.speaker
        const lines = text.split('\n').map((l: string) => l.trim()).filter(Boolean);
        const parts: any[] = [];
        let currentSpeaker = s1Name;

        for (const line of lines) {
          const match = line.match(/^([^:：]+)[:：]\s*(.*)$/);
          if (match) {
            const parsedName = match[1].trim();
            const spokenText = match[2].trim();
            if (parsedName.toLowerCase().includes(s2Name.toLowerCase())) {
              currentSpeaker = s2Name;
            } else if (parsedName.toLowerCase().includes(s1Name.toLowerCase())) {
              currentSpeaker = s1Name;
            }
            if (spokenText) {
              parts.push({
                text: `${currentSpeaker}: ${spokenText}`,
                speechMetadata: { speaker: currentSpeaker }
              });
            }
          } else {
            parts.push({
              text: `${currentSpeaker}: ${line}`,
              speechMetadata: { speaker: currentSpeaker }
            });
            currentSpeaker = currentSpeaker === s1Name ? s2Name : s1Name;
          }
        }

        if (parts.length === 0) {
          parts.push({
            text: `${s1Name}: ${text}`,
            speechMetadata: { speaker: s1Name }
          });
        }

        contents = [{ role: "user", parts }];
        modelsToTry = ["gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview"];
      } else {
        const voiceName = getValidVoice(voice);
        speechConfig = {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        };
        contents = [{ parts: [{ text }] }];
        modelsToTry = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview"];
      }

      let lastError: any = null;
      let lastErrorMessage = "";

      const attemptTTS = async (modelName: string) => {
        const response = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig,
          },
        });

        let base64Audio: string | undefined;
        for (const cand of response.candidates || []) {
          if (cand.finishReason && cand.finishReason === "SAFETY") {
            lastErrorMessage = "Audio generation was filtered by safety policies. Please adjust the text.";
          }
          for (const part of cand.content?.parts || []) {
            if (part.inlineData?.data) {
              base64Audio = part.inlineData.data;
              break;
            }
          }
          if (base64Audio) break;
        }

        if (base64Audio) {
          return extractPCMFromWavOrRaw(base64Audio);
        }

        const candText = response.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candText) {
          lastErrorMessage = candText;
        }
        return null;
      };

      for (const modelName of modelsToTry) {
        try {
          const pcmBase64 = await attemptTTS(modelName);
          if (pcmBase64) {
            return res.json({ audio: pcmBase64, modelUsed: modelName });
          }
        } catch (err: any) {
          lastError = err;
          console.warn(`TTS attempt with model ${modelName} failed:`, err?.message || err);
        }
      }

      // If multi-speaker failed across multi-speaker models (e.g. strict single-bucket 429 or fallback needed),
      // try one brief backoff on the primary model before returning a rate-limit error
      const isTransientQuota =
        typeof lastError?.message === "string" &&
        (lastError.message.includes("429") || lastError.message.includes("503") || lastError.message.includes("RESOURCE_EXHAUSTED"));

      if (isTransientQuota) {
        await sleep(2500);
        for (const modelName of modelsToTry) {
          try {
            const pcmBase64 = await attemptTTS(modelName);
            if (pcmBase64) {
              return res.json({ audio: pcmBase64, modelUsed: modelName });
            }
          } catch (err: any) {
            lastError = err;
          }
        }
      }

      // Final graceful fallback for multi-speaker if dialogue formatting caused a model error: retry as single-speaker
      if (isMultiSpeaker && lastError && !isTransientQuota) {
        try {
          const fallbackVoice = getValidVoice(speakers?.[0]?.voice || voice);
          const response = await ai.models.generateContent({
            model: "gemini-3.8-flash-lite-tts",
            contents: [{ parts: [{ text }] }],
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: fallbackVoice } }
              },
            },
          });
          const fallbackAudio = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData?.data)?.inlineData?.data;
          if (fallbackAudio) {
            return res.json({ audio: extractPCMFromWavOrRaw(fallbackAudio), modelUsed: "gemini-3.8-flash-lite-tts" });
          }
        } catch (fallbackErr: any) {
          console.warn("Multi-speaker single-voice fallback failed:", fallbackErr?.message || fallbackErr);
        }
      }

      let finalMessage = lastErrorMessage || lastError?.message || "Failed to generate audio";
      finalMessage = parseCleanErrorMessage(finalMessage);
      if (typeof finalMessage === "string" && (finalMessage.includes("429") || finalMessage.includes("quota") || finalMessage.includes("RESOURCE_EXHAUSTED"))) {
        finalMessage = "API Rate Limit: The free quota limit was reached (max 3 requests/min). Please wait 15-30 seconds and try again.";
      }

      res.status(500).json({ error: finalMessage });
    } catch (error: any) {
      console.error("TTS Route Error:", error);
      res.status(500).json({ error: parseCleanErrorMessage(error.message) });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
      plugins: [
        {
          name: "disable-hmr-client-ws",
          transform(code, id) {
            if (id.replace(/\\/g, "/").includes("vite/dist/client/client.mjs")) {
              const patched = code
                .replace(
                  "transport.connect(createHMRHandler(handleMessage));",
                  "/* HMR disabled: WebSocket connection skipped */"
                )
                .replace(
                  'throw new Error("send was called before connect");',
                  "return;"
                )
                .replace(
                  'throw new Error("invoke was called before connect");',
                  "return;"
                );
              return {
                code: patched,
                map: null,
              };
            }
          },
        },
      ],
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
