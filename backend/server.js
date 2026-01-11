import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Check if key exists
if (!process.env.OPENAI_API_KEY) {
    console.log("❌ ERROR: No API Key found in .env file");
}

const genAI = new GoogleGenerativeAI(process.env.OPENAI_API_KEY);

app.post('/api/chat', async (req, res) => {
    console.log("📩 Received message from React...");

    try {
        const { messages } = req.body;
        const userPrompt = messages[messages.length - 1].content;

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        console.log("🤖 Calling Google Gemini API...");
        const result = await model.generateContent(userPrompt);
        const response = await result.response;
        const text = response.text();

        console.log("✅ Success! Sending reply.");
        res.json({ reply: text });

    } catch (error) {
        // THIS WILL PRINT THE ACTUAL ERROR TO YOUR TERMINAL
        console.error("❌ BACKEND ERROR:", error.message);
        
        res.status(500).json({ 
            error: "AI Service Error", 
            message: error.message 
        });
    }
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));