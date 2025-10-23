import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const PORT = 3000;
const SERVER_SECRET = process.env.SERVER_SECRET;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

/* ===========================
   1️⃣ Health Check
=========================== */
app.get("/", (req, res) => {
  res.send("✅ Multilingual Email Assistant backend running.");
});

/* ===========================
   2️⃣ Generate Email Endpoint
=========================== */
app.post("/api/generate", async (req, res) => {
  try {
    const providedSecret = req.headers["x-extension-secret"];
    if (providedSecret !== SERVER_SECRET)
      return res.status(401).json({ error: "unauthorized" });

    const { prompt, tone = "default", language = "English" } = req.body;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a multilingual email assistant. Reply in ${language} with a ${tone} tone.`,
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok)
      return res.status(500).json({ error: data.error || "OpenAI error" });

    const reply = data.choices?.[0]?.message?.content || "No reply generated.";
    res.json({ text: reply });
  } catch (err) {
    console.error("❌ /api/generate error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/* ===========================
   3️⃣ Translate Endpoint
=========================== */
app.post("/api/translate", async (req, res) => {
  try {
    const { text, targetLang } = req.body;
    if (!text || !targetLang)
      return res.status(400).json({ error: "Missing parameters" });

    const completion = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: `Translate the following text into ${targetLang}.` },
          { role: "user", content: text },
        ],
      }),
    });

    const data = await completion.json();
    const translated = data?.choices?.[0]?.message?.content?.trim();

    res.json({ translatedText: translated || "(Translation failed: empty response)" });
  } catch (err) {
    console.error("🔥 Translate error:", err);
    res.status(500).json({ error: err.message });
  }
});

/* ===========================
   4️⃣ Proofread Endpoint
=========================== */
// ✅ PROOFREAD ROUTE
app.post("/api/proofread", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Missing text" });

    const completion = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are an expert editor and proofreader. Correct grammar, punctuation, and clarity while keeping the same tone and meaning.",
          },
          { role: "user", content: text },
        ],
      }),
    });

    const data = await completion.json();
    const proofed = data?.choices?.[0]?.message?.content?.trim();

    res.json({ proofedText: proofed || "(Proofreading failed: empty response)" });
  } catch (err) {
    console.error("🔥 Proofread error:", err);
    res.status(500).json({ error: err.message });
  }
});

/* ===========================
   5️⃣ Start Server
=========================== */
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
