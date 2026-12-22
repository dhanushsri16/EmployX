const User = require('../Schema/user');
const jwt = require('jsonwebtoken');

// REGISTER
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

const existingUser = await User.findOne({ email });

if (existingUser) {
    return res.status(400).json({
        message: 'Email already exists'
    });
}

const user = await User.create({
    name,
    email,
    password,
    profileImage: req.file
        ? `/uploads/${req.file.filename}`
        : ''
});

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// LOGIN
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser };