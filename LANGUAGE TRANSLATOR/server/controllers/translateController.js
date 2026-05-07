const History = require('../models/History');
const Favorite = require('../models/Favorite');

const { detectAndTransliterate } = require('../services/transliterationService');

// Helper function to simulate translation
// Using Google Translate free endpoint for highly accurate results
const mockTranslate = async (text, sourceLang, targetLang) => {
    try {
        const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`);
        const data = await response.json();
        
        if (data && data[0] && data[0][0] && data[0][0][0]) {
            // Google Translate returns an array of arrays for long texts. We map over them.
            return data[0].map(item => item[0]).join('');
        }
        return `[Translated to ${targetLang}]: ${text}`;
    } catch (err) {
        console.error('Translation Error:', err);
        return `[Translated to ${targetLang}]: ${text}`;
    }
};

// @desc    Translate text
// @route   POST /api/translate
// @access  Private (or Public depending on needs, setting private for history tracking)
const translateText = async (req, res) => {
    try {
        const { text, sourceLang, targetLang } = req.body;
        const autoDetectRomanized = req.body.autoDetectRomanized !== false;

        if (!text || !sourceLang || !targetLang) {
            return res.status(400).json({ message: 'Please provide text, source language, and target language' });
        }

        let textToTranslate = text;
        let transliterationResult = { isRomanized: false, detectedLanguage: null, nativeScript: null };

        if (autoDetectRomanized) {
            transliterationResult = await detectAndTransliterate(text, targetLang);
            if (transliterationResult.isRomanized && transliterationResult.nativeScript) {
                textToTranslate = transliterationResult.nativeScript;
            }
        }

        let translatedText;
        if (transliterationResult.translation) {
            // Use the single-pass Gemini translation
            translatedText = transliterationResult.translation;
        } else {
            // Fallback to legacy Google Translate
            translatedText = await mockTranslate(textToTranslate, sourceLang, targetLang);
        }

        // Save to history if user is logged in
        if (req.user) {
            await History.create({
                user: req.user._id,
                sourceLanguage: sourceLang,
                targetLanguage: targetLang,
                sourceText: text,
                translatedText
            });
        }

        res.status(200).json({ 
            translatedText,
            isRomanized: transliterationResult.isRomanized,
            detectedLanguage: transliterationResult.detectedLanguage,
            nativeScript: transliterationResult.nativeScript
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get translation history
// @route   GET /api/translate/history
// @access  Private
const getHistory = async (req, res) => {
    try {
        const history = await History.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
        res.status(200).json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add to favorites
// @route   POST /api/translate/favorites
// @access  Private
const addFavorite = async (req, res) => {
    try {
        const { sourceLanguage, targetLanguage, sourceText, translatedText, category } = req.body;

        const favorite = await Favorite.create({
            user: req.user._id,
            sourceLanguage,
            targetLanguage,
            sourceText,
            translatedText,
            category
        });

        res.status(201).json(favorite);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get favorites
// @route   GET /api/translate/favorites
// @access  Private
const getFavorites = async (req, res) => {
    try {
        const favorites = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json(favorites);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Chatbot assistant
// @route   POST /api/translate/chat
// @access  Public
const chatAssistant = async (req, res) => {
    try {
        const { message } = req.body;
        // Mock AI Response
        let reply = "I am your TravelLingo assistant! How can I help you with your journey today?";
        if (message.toLowerCase().includes("hello")) reply = "Hello traveler! Need any phrase translations?";
        if (message.toLowerCase().includes("recommend")) reply = "I recommend trying local delicacies! You can ask me how to say 'This is delicious' in any language.";
        
        res.status(200).json({ reply });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    translateText,
    getHistory,
    addFavorite,
    getFavorites,
    chatAssistant
};
