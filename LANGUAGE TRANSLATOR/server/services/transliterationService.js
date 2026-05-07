const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Simple cache to prevent redundant LLM calls
const transliterationCache = new Map();

const langMap = { 
    hi: 'Hindi', te: 'Telugu', ta: 'Tamil', mr: 'Marathi', gu: 'Gujarati', 
    bn: 'Bengali', kn: 'Kannada', ml: 'Malayalam', pa: 'Punjabi', ur: 'Urdu', or: 'Odia' 
};

/**
 * Uses a free public API fallback if Gemini fails or API key is mock
 */
const freeFallbackTransliterate = async (text) => {
    try {
        // 1. Detect Language
        const detectRes = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(text)}`);
        const detectData = await detectRes.json();
        const detectedCode = detectData[2]; // e.g., 'hi', 'te'
        
        if (!detectedCode || detectedCode === 'en' || !langMap[detectedCode]) {
            return { isRomanized: false, detectedLanguage: null, nativeScript: null, translation: null };
        }

        // 2. Transliterate using Google Input Tools
        const inputToolsUrl = `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=${detectedCode}-t-i0-und&num=1`;
        const inputRes = await fetch(inputToolsUrl);
        const inputData = await inputRes.json();
        
        if (inputData[0] === 'SUCCESS' && inputData[1] && inputData[1][0] && inputData[1][0][1]) {
            const nativeScript = inputData[1][0][1][0];
            return {
                isRomanized: true,
                detectedLanguage: langMap[detectedCode],
                nativeScript: nativeScript,
                translation: null // Controller will fallback to translate API
            };
        }
        
        return { isRomanized: false, detectedLanguage: null, nativeScript: null, translation: null };
    } catch (e) {
        console.error("Free fallback failed:", e);
        return { isRomanized: false, detectedLanguage: null, nativeScript: null, translation: null };
    }
};

/**
 * Uses Gemini AI to detect if text is romanized, convert it to native script, and translate it.
 * @param {string} text - The input text from the user
 * @param {string} targetLang - The target language code or name
 * @returns {Promise<{isRomanized: boolean, detectedLanguage: string | null, nativeScript: string | null, translation: string | null}>}
 */
const detectAndTransliterate = async (text, targetLang) => {
    try {
        const cacheKey = `${text}_${targetLang}`;
        if (transliterationCache.has(cacheKey)) {
            return transliterationCache.get(cacheKey);
        }

        // Check if we need to use the free fallback immediately
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock_gemini_key') {
            console.log("Using free transliteration API fallback...");
            const fallbackResult = await freeFallbackTransliterate(text);
            transliterationCache.set(cacheKey, fallbackResult);
            return fallbackResult;
        }

        const prompt = `You are a high-precision multilingual translation engine with mandatory transliteration support.

STRICT EXECUTION PIPELINE (DO NOT SKIP ANY STEP):

STEP 1: Analyze the input text.
- If the text is written in English letters but represents another language (romanized text such as Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, etc.), DO NOT treat it as English.

STEP 2: Language Detection
- Identify the actual source language.
- If uncertain, choose the most probable Indian or non-English language based on phonetics.

STEP 3: Transliteration (MANDATORY if romanized)
- Convert the romanized text into its correct native script.

STEP 4: Translation
- Translate the native script into the target language.

STEP 5: Output (STRICT JSON FORMAT ONLY)
Return ONLY valid JSON. No explanations.

{
  "detected_language": "<language>",
  "native_script": "<text in original script>",
  "translation": "<final translated text>"
}

IMPORTANT RULES:
- Romanized input MUST NEVER be treated as English.
- Always perform transliteration before translation if applicable.
- Handle spelling variations (example: "ela unnava", "ela unnav", "ela unava").
- Support mixed language inputs (Hinglish, Tanglish, etc.).
- If input is already in native script, skip transliteration but still return it.
- Ensure output is ALWAYS valid JSON (no extra text).

INPUT:
${text}

TARGET LANGUAGE:
${targetLang}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                // Guarantee JSON output
                responseMimeType: "application/json",
            }
        });

        const outputText = response.text;
        const parsedJson = JSON.parse(outputText);
        
        let detectedLanguage = parsedJson.detected_language;
        let nativeScript = parsedJson.native_script;
        let translation = parsedJson.translation;

        // Determine if it was actually romanized (if detected language is not English, and native script doesn't equal the exact input characters)
        // A simple heuristic: if it detected a non-English language and generated a native script that isn't just the english letters.
        const isRomanized = detectedLanguage && detectedLanguage !== 'English' && nativeScript !== text;

        const result = {
            isRomanized: !!isRomanized,
            detectedLanguage: detectedLanguage !== 'Unknown' ? detectedLanguage : null,
            nativeScript: nativeScript || text,
            translation: translation || null
        };

        // Store in cache (limit cache size loosely)
        if (transliterationCache.size > 500) {
            const firstKey = transliterationCache.keys().next().value;
            transliterationCache.delete(firstKey);
        }
        transliterationCache.set(cacheKey, result);

        return result;

    } catch (error) {
        console.error('Error in detectAndTransliterate:', error);
        console.log("Falling back to free transliteration API...");
        return await freeFallbackTransliterate(text);
    }
};

module.exports = {
    detectAndTransliterate
};
