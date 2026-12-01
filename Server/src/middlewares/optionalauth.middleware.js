const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/users");
const RevokedToken = require("../models/revokedToken");

const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return next();
        }

        const token = authHeader.slice(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

        if (await RevokedToken.exists({ tokenHash })) {
            return next();
        }

        const user = await User.findById(decoded.id).select("-password");

        if (user && user.isActive) {
            req.user = user;
        }
    } catch (error) {
        
    }

    next();
};

module.exports = optionalAuth;