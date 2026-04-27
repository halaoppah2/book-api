import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// function to generate a JWT token
const generateToken = (userId) => {
 return jwt.sign({userId}, process.env.JWT_SECRET, { expiresIn: "1h" });
}

// Placeholder routes for registration
router.post("/register", async (req, res) => {
  // Registration logic
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Basic password validation
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // Basic username validation
    if(username.length < 3) {
      return res.status(400).json({ message: "Username must be at least 3 characters long" });
    }

    // check if email already exists 
  const existingEmail = await User.findOne({ email});
    if (existingEmail) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // check if username already exists
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ message: "Username already exists" });
    }

    // get a random profile image/ avatar
    const profileImage = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
    // create a user
    const user = new User({ 
      email, 
      username,
      password,
      profileImage
    });

    await user.save();

    // generate a token and send it to the client 
    const token = generateToken(user._id);

    // send the token and user info to the client
    res.status(201).json({ 
      token, 
      user: 
      { id: user._id, 
        username: user.username, 
        email: user.email, 
        profileImage: user.profileImage 
      } 
    });

  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});


// Placeholder routes for login
router.post("/login", async (req, res) => {
  // Login logic
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // check if password is correct
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // generate a token and send it to the client
    const token = generateToken(user._id);

    // send the token and user info to the client
    res.json({ 
      token, 
      user: 
      { id: user._id, 
        username: user.username, 
        email: user.email, 
        profileImage: user.profileImage 
      } 
    });

  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;