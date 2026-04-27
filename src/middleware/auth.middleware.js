import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Middleware to protect routes
export const protectRoute = async (req, res, next) => {
    try {
     //get token from header
     const token = req.header("Authorization").replace("Bearer ", "");

        // check if token exists
        if (!token) {
            return res.status(401).json({ message: "Access denied. No token provided." });
        }

        // verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // find user
        const user = await User.findById(decoded.userId).select("-password");
        if (!user) {
            return res.status(401).json({ message: "Token is not valid." });
        }

        req.user = user;

    } catch (error) {
        console.error("Authentication error:", error.message);
        res.status(401).json({ message: "Invalid token." });
    }
};

export default protectRoute;