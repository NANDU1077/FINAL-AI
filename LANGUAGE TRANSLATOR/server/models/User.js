const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        default: 'Traveler'
    },
    email: {
        type: String,
        unique: true,
        sparse: true // Allows multiple null values
    },
    phone: {
        type: String,
        unique: true,
        sparse: true
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
