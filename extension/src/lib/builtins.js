// src/lib/builtins.js
// Placeholder wrappers for built-in APIs. Real method names and behavior may differ across Chrome versions.
export async function useWriter(promptText, opts = {}) {
  if (window.Writer && typeof Writer.availability === 'function') {
    const avail = await Writer.availability();
    if (avail === 'available') {
      const writer = await Writer.create(opts || {});
      if (writer.write) return await writer.write(promptText);
    }
  }
  throw new Error('Writer not available');
}

export async function useTranslator(text, target='es') {
  if (window.Translator && typeof Translator.availability === 'function') {
    const avail = await Translator.availability({ targetLanguage: target });
    if (avail === 'available') {
      const translator = await Translator.create({ targetLanguage: target });
      return await translator.translate(text);
    }
  }
  throw new Error('Translator not available');
}

export async function useProofreader(text) {
  if (window.Proofreader && typeof Proofreader.availability === 'function') {
    const avail = await Proofreader.availability();
    if (avail === 'available') {
      const proof = await Proofreader.create();
      return await proof.proofread(text);
    }
  }
  throw new Error('Proofreader not available');
}
