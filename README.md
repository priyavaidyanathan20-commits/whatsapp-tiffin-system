# 🌐 Multilingual Email Assistant – Chrome Extension

An intelligent Chrome Extension that helps users **write, translate, and proofread emails in multiple languages directly inside Gmail** using AI.

---

## ✨ Features

✅ **AI-Powered Writing Assistance**  
Generate context-aware email replies and drafts with natural, human-like tone.

✅ **Instant Translation**  
Translate emails between English, Hindi, Tamil, and more — seamlessly within Gmail.

✅ **Smart Proofreading**  
Fix grammar, tone, and clarity errors in one click.

✅ **Lightweight & Secure**  
All requests handled through secure API calls; no data stored locally.

✅ **Easy to Use**  
Clean modal UI injected directly into Gmail with floating action buttons.

---

## 🏗️ Project Structure

```
chrome-extension/
├── manifest.json           # Chrome Extension configuration
├── background.js           # Handles API calls & OpenAI requests
├── content.js              # Injects modal UI into Gmail
├── modal.html/css/js       # Frontend for AI actions (Generate / Translate / Proofread)
├── popup.html/js           # Optional extension popup settings
└── assets/icons/           # Extension icons and assets
```

---

## ⚙️ Installation (For Testing or Demo)

1. **Clone this repository**
   ```bash
   git clone https://github.com/<your-username>/Multilingual-Email-Assistant-Chrome-Extension.git
   cd Multilingual-Email-Assistant-Chrome-Extension
   ```

2. **Set up environment variables**
   - Create a `.env` file in the project root with your OpenAI API key:
     ```
     OPENAI_API_KEY=your_openai_api_key_here
     ```
   - ⚠️ Do **not** commit this file to GitHub.

3. **Build and Load the Extension**
   - Open **Chrome → Extensions → Manage Extensions**.
   - Turn on **Developer Mode**.
   - Click **Load unpacked** and select your project folder.
   - The extension icon will appear in Chrome’s toolbar.

4. **Open Gmail**
   - Click the AI icon or floating button to open the Multilingual Assistant.
   - Choose an action:
     - ✍️ Generate Email
     - 🌍 Translate Email
     - ✅ Proofread Email

---

## 🎥 Demo

👉 [Live Demo / YouTube Video Link](https://youtu.be/your-demo-video-link)  
(Include a short 2–3 minute walkthrough of your Chrome Extension in action.)

---

## 🧠 Tech Stack

- **Chrome Extensions API**
- **JavaScript (Vanilla + DOM Manipulation)**
- **HTML / CSS / Tailwind (optional)**
- **OpenAI API** – for writing, translation, and proofreading
- **Gmail Web Integration** via content scripts

---

## 🔒 Environment & Security

- All API keys are stored securely in `.env` and **never hardcoded**.  
- `.env` is included in `.gitignore` to prevent accidental leaks.  
- Follows [GitHub’s Secret Scanning Protection](https://docs.github.com/en/code-security/secret-scanning).

---

## 🧑‍💻 Contributors

**Priya Vaidyanathan**  
💡 Developer & Designer | AI + Chrome Extension Enthusiast  
📧 Contact: [your.email@example.com](mailto:your.email@example.com)

---

## 📄 License

This project is licensed under the **MIT License** — free for personal and commercial use.

---

## 🏁 Submission Info (Hackathon)

- **Project Name:** Multilingual Email Assistant – Chrome Extension  
- **Demo Type:** Chrome Extension + Live Demo  
- **Access Provided:** Public GitHub Repository + YouTube Demo Link  
- **APIs Used:** OpenAI API (Writer, Translator, Proofreader)
