const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const generateToken = (user) => {
    const accessToken = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    const refreshToken = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );

    // Hash the refresh token before saving in DB
    const hashedRefreshToken = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex");

    return { accessToken, refreshToken, hashedRefreshToken };
};

module.exports = generateToken;
