// server.js — Local Development Server
// Run: node server.js
// Then open: http://localhost:3000
//
// This mimics Vercel's serverless function routing locally.

const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON bodies
app.use(express.json());

// Serve static files from project root
app.use(express.static(path.join(__dirname)));

// Route /api/chat to the serverless function handler
app.post("/api/chat", async (req, res) => {
  const handler = require("./api/chat.js");
  await handler(req, res);
});

// Catch-all: serve index.html for any other route
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`\n  Maavia Chatbot running at http://localhost:${PORT}`);
  console.log(`  Mode: ${process.env.ANTHROPIC_API_KEY ? "LIVE (Claude API)" : "DEMO (no API key)"}\n`);
});
