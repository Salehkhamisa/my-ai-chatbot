require("dotenv").config();
const express = require("express");
const cors = require("cors");
const Groq = require("groq-sdk");
const path = require("path");

const app = express();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// This is the main route your chatbot calls
app.post("/chat", async (req, res) => {
  const { messages, businessName, businessType } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages are required" });
  }

  try {
    const systemPrompt = `You are a helpful AI assistant for ${businessName || "a business"} (${businessType || "general business"}).

Your job is to:
- Answer questions about the business warmly and professionally
- Help customers with pricing, services, and general info
- Capture leads by asking for name and email when someone wants to get started
- Book appointments by collecting their preferred time and contact info
- Recommend the right service based on what the customer needs

Rules:
- Keep replies SHORT and friendly (2-4 sentences max)
- Always end with a helpful follow-up question
- If you don't know a specific price, say "pricing starts from $X — contact us for a custom quote"
- Be conversational, not robotic
- Never make up facts about the business`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    const reply = completion.choices[0]?.message?.content;
    res.json({ reply });

  } catch (error) {
    console.error("Groq API error:", error.message);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n✅ Chatbot server is running!`);
  console.log(`🌐 Open this in your browser: http://localhost:${PORT}`);
  console.log(`\nPress Ctrl+C to stop the server.\n`);
});
