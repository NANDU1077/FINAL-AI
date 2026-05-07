const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Direct Login/Register
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
    try {
        const { identifier } = req.body;

        if (!identifier) {
            return res.status(400).json({ message: 'Please provide an email or phone number' });
        }

        const isEmail = identifier.includes('@');
        let query = isEmail ? { email: identifier } : { phone: identifier };

        // Find or create user
        let user = await User.findOne(query);
        if (!user) {
            user = await User.create(query);
        }

        res.json({
            _id: user.id,
            name: user.name,
            email: user.email || user.phone,
            phone: user.phone,
            token: generateToken(user._id)
        });

    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ message: 'Error during login. Please try again later.' });
    }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    res.status(200).json(req.user);
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            if (req.body.email) user.email = req.body.email;
            if (req.body.phone) user.phone = req.body.phone;

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone,
                token: generateToken(updatedUser._id) // optionally refresh token
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    login,
    getMe,
    updateProfile
};
