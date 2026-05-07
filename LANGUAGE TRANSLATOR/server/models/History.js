const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    sourceLanguage: {
        type: String,
        required: true
    },
    targetLanguage: {
        type: String,
        required: true
    },
    sourceText: {
        type: String,
        required: true
    },
    translatedText: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('History', historySchema);
