import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

/* ================= GLOBAL LOGGER ================= */
app.use((req, res, next) => {
  console.log(`\n${req.method} ${req.url} | ${new Date().toLocaleTimeString()}`);
  next();
});

/* ================= ROUTES ================= */

// Root check
app.get("/", (req, res) => {
  console.log(" Root API Hit");
  res.send(" AI Interview Server Running...");
});

/* ================= INTERVIEW API ================= */
app.post("/interview", async (req, res) => {
  const { type, text, question } = req.body;

  let prompt = "";

  // 🟢 INTRO → FIRST QUESTION
  if (type === "intro") {
    prompt = `
User Introduction:
${text}

Act like a technical interviewer.

Ask ONLY 1 simple interview question based on the user.
Return ONLY the question text. No explanation.
`;
  }

  // 🔵 ANSWER → SCORE + NEXT QUESTION
  else if (type === "answer") {
    prompt = `
Act like a strict technical interviewer.

Question: ${question}
User Answer: ${text}

IMPORTANT:
Return ONLY valid JSON. No extra text.

{
  "score": number (0-10),
  "strength": "one short line",
  "improvement": "one short line",
  "question": "next question (easy if score < 5, medium if 5-7, hard if >7)"
}
`;
  } 
  
  else {
    return res.json({ error: "Invalid type" });
  }
//Model
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user", // ✅ IMPORTANT FIX
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    console.log("FULL RESPONSE:", JSON.stringify(data, null, 2));

    let aiText =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // 🧼 CLEAN RESPONSE
    const cleanText = aiText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    console.log("CLEAN:", cleanText);

    // 🟢 INTRO RESPONSE
    if (type === "intro") {
      return res.json({
        question: cleanText || "Tell me about yourself in more detail."
      });
    }

    // 🔵 ANSWER RESPONSE
    let parsed;

    try {
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      const targetJson = jsonMatch ? jsonMatch[0] : cleanText;
      parsed = JSON.parse(targetJson);
    } catch (err) {
      console.log("❌ JSON ERROR:", aiText);

      parsed = {
        score: 0,
        strength: "Could not understand answer",
        improvement: "Try explaining more clearly",
        question: "Can you explain your answer again?"
      };
    }

    return res.json({
      score: parsed.score || 0,
      strength: parsed.strength || "",
      improvement: parsed.improvement || "",
      question: parsed.question || "Tell me more about this concept."
    });

  } catch (error) {
    console.log("❌ SERVER ERROR:", error.message);

    return res.json({
      error: "Something went wrong"
    });
  }
});

/* ================= SERVER ================= */

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`
========================================
 Server running on http://localhost:${PORT}
 Ready to take interviews!
========================================
`);
});
