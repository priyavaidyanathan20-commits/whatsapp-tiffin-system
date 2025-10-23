# 🌐 Multilingual Email Assistant — Chrome Extension

### 🚀 Overview
**Multilingual Email Assistant** is a Chrome Extension that integrates seamlessly into **Gmail** to help users **generate, translate, and proofread** emails using **Chrome’s built-in Gemini Nano APIs** (or a local Node.js backend for testing).  

It provides an **AI-powered writing companion** directly inside Gmail’s compose box, saving time and bridging language barriers for professionals and students.

---

## 🧩 Problem Statement
Writing professional emails in multiple languages is time-consuming and error-prone — especially when switching tones (formal/informal) or correcting grammar quickly.  
The **Multilingual Email Assistant** solves this by enabling users to:
- Generate full emails from short prompts  
- Translate drafts instantly into local languages (Hindi, Tamil, etc.)  
- Proofread for grammar, punctuation, and tone — all without leaving Gmail  

---

## ✨ Key Features
| Feature | Description |
|----------|--------------|
| 📨 **Smart Email Generation** | Generates full emails from a brief prompt using the Gemini Nano Prompt API. |
| 🌍 **Instant Translation** | Translates emails between English, Hindi, and Tamil using the Translator API (or local `/api/translate` route). |
| 🧠 **AI Proofreading** | Enhances grammar, tone, and clarity using the Rewriter/Proofreader API (or local `/api/proofread`). |
| 💬 **Tone Selector** | Choose from *Formal*, *Friendly*, or *Persuasive* tones before generation. |
| 🔒 **Secure Local Backend** | Uses a secret key (`x-extension-secret`) to protect API routes during testing. |
| 🧰 **Offline Prototype** | Works with OpenAI as a local stand-in for Gemini Nano for easy reproducibility. |

---

## 🧠 APIs & Tools Used
| Category | API / Tool | Purpose |
|-----------|-------------|----------|
| **Built-in AI APIs** | Gemini Nano Prompt API, Translator API, Rewriter API | AI email generation, translation, proofreading |
| **Browser Platform** | Chrome Extensions (Manifest V3) | Inject UI in Gmail compose box |
| **Backend (local)** | Node.js + Express | API testing layer |
| **Language Models (mock)** | OpenAI GPT API | Local fallback for Gemini Nano |
| **UI Frameworks** | HTML, TailwindCSS, Vanilla JS | Modal and content script UI |
| **Security** | `x-extension-secret` | Secure extension-to-backend communication |

---

## 🧰 Architecture Overview

```
chrome-extension/
 ├─ manifest.json
 ├─ background.js       ← Handles API calls
 ├─ content.js          ← Injects modal UI in Gmail
 ├─ modal.html/css/js   ← User interface for Generate / Translate / Proofread
 ├─ popup.html/js       ← Optional extension settings
 └─ assets/icons/

server/
 ├─ index.js            ← Express backend with /api/generate, /api/translate, /api/proofread
 ├─ .env                ← Contains API keys and secrets
 └─ package.json
```

---

## ⚙️ Setup & Installation

### 1️⃣ Clone Repository
```bash
git clone https://github.com/yourusername/multilingual-email-assistant.git
cd multilingual-email-assistant
```

### 2️⃣ Run Local Backend
```bash
cd server
npm install express node-fetch dotenv cors
```

Create `.env`:
```bash
OPENAI_API_KEY=your_openai_api_key_here
SERVER_SECRET=my-secret
```

Start server:
```bash
node index.js
```

Server runs at:
```
http://localhost:3000
```

### 3️⃣ Load Chrome Extension
1. Open **chrome://extensions/**
2. Enable **Developer Mode**
3. Click **Load unpacked**
4. Select the `chrome-extension/` folder  
5. Open Gmail → click ✨ **Generate Email**

---

## 🧪 Testing the APIs
Example test for proofreading route:
```bash
curl -X POST http://localhost:3000/api/proofread   -H "Content-Type: application/json"   -H "x-extension-secret: my-secret"   -d '{"text":"this is a test email. it have bad grammar"}'
```

Expected response:
```json
{
  "result": "This is a test email. It has poor grammar corrected now."
}
```

---

## 🎬 Demo Video

🎥 **YouTube Demo (under 3 minutes):**  
➡️ [https://youtu.be/your-demo-video-link](https://youtu.be/your-demo-video-link)

The video shows:
- The extension installed in Chrome  
- “Generate Email” button in Gmail  
- Live examples of email generation, translation, and proofreading  

---

## 🌐 Live Demo

🔗 **Public Live Demo URL:**  
https://your-live-demo-or-vercel-app-url

or

🔗 **Backend Endpoint (for judging):**  
http://localhost:3000 (instructions included)

---

## 🧑‍💻 GitHub Repository
📦 **Public Source Code:**  
[https://github.com/yourusername/multilingual-email-assistant](https://github.com/yourusername/multilingual-email-assistant)

License: **MIT License**

---

## 🛡️ Privacy & Compliance
- No user data stored or shared externally.  
- AI requests are local or on-device when Gemini Nano is available.  
- Complies with Chrome Extension Manifest V3 security requirements.  

---

## 🏁 Submission Summary

| Field | Description |
|--------|--------------|
| **Project Name** | Multilingual Email Assistant |
| **Challenge** | Google Chrome Built-in AI Challenge 2025 |
| **Track** | Built-in AI — Chrome Extensions |
| **Platform** | Chrome (Manifest V3) |
| **APIs Used** | Gemini Nano Prompt API, Translator API, Rewriter API |
| **Fallback Stack** | Node.js + Express + OpenAI |
| **Target Users** | Professionals, students, multilingual email writers |
| **Video Duration** | < 3 minutes |
| **License** | MIT |
| **Access** | Public GitHub + Live demo link |

---

## 🙌 Credits
Developed by **Priya** for the **Google Chrome Built-in AI Challenge 2025**.  
Inspired by the power of on-device AI to make communication seamless and inclusive.
