import express from 'express';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Preset list of AI captions
const CAPTION_TEMPLATES = [
  "Defying gravity in the coding realm. The code compiles, the mind wanders 🚀✨ #AntiGravity #cypherpunk #dev",
  "Lost in the neon flow of nodes and promises. The future is asynchronous 💻🌌 #neonCoding #ExpressJS #web3",
  "Quantum state: Compiling code while dreaming of lightspeed travels. 💫 #QuantumCode #FullStack",
  "Pixel perfect interfaces are not just designed, they are engineered with soul. ✨📐 #UXUI #premiumDesign",
  "Another day, another stack. Breaking barriers and lifting off! 🛰️🛸 #antigravity #nextgen",
];

const HASHTAG_LIST = [
  "#AntiGravity", "#Futuristic", "#WebDev", "#ReactJS", "#Cyberpunk",
  "#AIArt", "#NodeJS", "#MongoDB", "#Glassmorphism", "#NextGenSocial"
];

const BIO_TEMPLATES = [
  "Neon rider in the digital grid. Building floating interfaces and typing asynchronous dreams. 🌌💾",
  "Full-stack alchemist converting coffee into sleek cyberpunk codebases. ☕✨",
  "Crafting high-fidelity virtual experiences. Driven by aesthetic code and micro-animations. 🛸📐",
  "Security specialist & database whisperer. Solving complex problems, one query at a time. 🕵️‍♂️🔒",
];

// @desc    Generate AI Captions
// @route   POST /api/ai/caption
// @access  Private
router.post('/caption', protect, (req, res) => {
  const { keyword } = req.body;
  
  // Select a random template and tailor it with the keyword if provided
  let selected = CAPTION_TEMPLATES[Math.floor(Math.random() * CAPTION_TEMPLATES.length)];
  if (keyword) {
    selected = `"${keyword}" reimagined: ${selected}`;
  }
  
  res.json({ caption: selected });
});

// @desc    Generate AI Hashtags
// @route   POST /api/ai/hashtags
// @access  Private
router.post('/hashtags', protect, (req, res) => {
  const { caption } = req.body;
  
  // Return a shuffled selection of hashtags
  const shuffled = [...HASHTAG_LIST].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 5);
  
  res.json({ hashtags: selected.join(' ') });
});

// @desc    Generate AI Bio
// @route   POST /api/ai/bio
// @access  Private
router.post('/bio', protect, (req, res) => {
  const { interests } = req.body;
  
  let bio = BIO_TEMPLATES[Math.floor(Math.random() * BIO_TEMPLATES.length)];
  if (interests) {
    bio = `${bio} Intersecting: ${interests}.`;
  }
  
  res.json({ bio });
});

// @desc    AI Content Moderation checking
// @route   POST /api/ai/moderate
// @access  Private
router.post('/moderate', protect, (req, res) => {
  const { text } = req.body;
  
  if (!text) {
    return res.status(400).json({ message: 'Text content to analyze is required' });
  }

  // Simple blacklist moderation check
  const badWords = ['hate', 'kill', 'abuse', 'spam', 'hack', 'scam', 'fraud'];
  const lowercaseText = text.toLowerCase();
  
  const flaggedWords = badWords.filter(word => lowercaseText.includes(word));
  const isSafe = flaggedWords.length === 0;
  
  res.json({
    isSafe,
    flaggedWords,
    toxicityScore: isSafe ? 0.05 : 0.85,
    recommendation: isSafe ? 'approve' : 'moderation_required',
  });
});

export default router;
