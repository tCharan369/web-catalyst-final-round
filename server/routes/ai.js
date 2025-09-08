const express = require("express");
const { protect } = require("../middleware/auth");
const OpenAI = require("openai");

const router = express.Router();

// Cerebras client (OpenAI-compatible)
const client = new OpenAI({
  apiKey: 'csk-jrcrrkve8cmmj8mm24yn2nnp6kkptw23yerfkkcdcww2pyc8',
  baseURL: "https://api.cerebras.ai/v1",
});

// 📌 Doubt Assistant
router.post("/doubt-assistant", protect, async (req, res) => {
  try {
    const { question, material } = req.body;
    if (!question) {
      return res.status(400).json({ message: "Question is required" });
    }

    // Use material context in prompt if provided
    let systemPrompt = "You are an educational AI assistant. Explain concepts in simple, clear words. Answer with only the key or important points in a few lines, concise and complete.";
    if (material) {
      systemPrompt += ` The student is asking about the material titled '${material}'. Answer the question in the context of this material.`;
    }

    // Call Cerebras LLM
    const completion = await client.chat.completions.create({
      model: "llama3.1-8b",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question },
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    const answer = completion.choices[0].message.content;

    res.json({
      question,
      answer,
      confidence: 0.95,
    });
  } catch (error) {
    console.error("AI Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 📌 Quiz Generator
router.post("/generate-quiz", protect, async (req, res) => {
  try {
    const { topic, difficulty = "medium", count = 5 } = req.body;

    if (!topic) {
      return res.status(400).json({ message: "Topic is required" });
    }

    // Ask AI to generate quiz
    const completion = await client.chat.completions.create({
      model: "llama3.1-8b",
      messages: [
        {
          role: "system",
          content: "You are a quiz generator. Create JSON output with multiple-choice questions only.",
        },
        {
          role: "user",
          content: `Generate ${count} ${difficulty} multiple-choice quiz questions on the topic "${topic}". 
          Format the output strictly as JSON with this structure:
          [
            {
              "question": "string",
              "options": ["A", "B", "C", "D"],
              "correctAnswer": "string"
            }
          ]`,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    let quiz;
    try {
      quiz = JSON.parse(completion.choices[0].message.content);
    } catch (parseError) {
      console.error("Quiz parse error:", parseError);
      return res.status(500).json({ message: "Failed to parse AI quiz response" });
    }

    res.json({
      topic,
      difficulty,
      quiz,
    });
  } catch (error) {
    console.error("AI Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
