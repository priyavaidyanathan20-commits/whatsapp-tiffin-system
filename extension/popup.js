async function translateAndWrite() {
  const inputText = document.getElementById('inputText').value;
  const language = document.getElementById('language').value;
  const tone = document.getElementById('tone').value;

  const prompt = `Write this email in a ${tone} tone: "${inputText}"`;

  // 1. Generate initial email text in English
  const writerResponse = await fetch('https://gemini-api.example.com/writer', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // 'Authorization': 'Bearer YOUR_KEY' (if needed)
    },
    body: JSON.stringify({ prompt })
  });
  const writerResult = await writerResponse.json();
  const englishEmail = writerResult.output;

  // 2. Translate to Hindi/Tamil
  const translatorResponse = await fetch('https://gemini-api.example.com/translator', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: englishEmail,
      target_language: language
    })
  });
  const translatedResult = await translatorResponse.json();
  const translatedEmail = translatedResult.output;

  // 3. Optional: Proofread the translated email
  const proofreaderResponse = await fetch('https://gemini-api.example.com/proofreader', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: translatedEmail })
  });
  const proofread = await proofreaderResponse.json();

  document.getElementById('outputText').innerText = proofread.output;


// Send the generated text to content.js
// chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
 // chrome.tabs.sendMessage(tabs[0].id, {
  //  action: 'insertEmailText',
  //  text: proofread.output  // This is the final text from AI
 // });
// });

}
