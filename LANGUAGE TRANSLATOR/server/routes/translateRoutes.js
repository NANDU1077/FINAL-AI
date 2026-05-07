const express = require('express');
const router = express.Router();
const { translateText, getHistory, addFavorite, getFavorites, chatAssistant } = require('../controllers/translateController');
const { protect } = require('../middleware/authMiddleware');

// Using optional authentication middleware for translation (if they are logged in, save history)
// But for this setup, we'll assume protect is required for history/favorites.
// To make translate public but save history if logged in, we could use a custom optionalAuth middleware.
// For simplicity, let's keep translate public, but if they want history, they should send token.

const optionalAuth = async (req, res, next) => {
    const jwt = require('jsonwebtoken');
    const User = require('../models/User');
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
        } catch (error) {
            console.error('Token verification failed in optional auth');
        }
    }
    next();
};

router.post('/', optionalAuth, translateText);
router.get('/history', protect, getHistory);
router.post('/favorites', protect, addFavorite);
router.get('/favorites', protect, getFavorites);
router.post('/chat', chatAssistant);

module.exports = router;
