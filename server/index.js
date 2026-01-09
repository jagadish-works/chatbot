require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Debug: Check if API key is loaded
console.log('API Key loaded:', !!process.env.GEMINI_API_KEY);
console.log('API Key length:', process.env.GEMINI_API_KEY?.length || 0);

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'API Key not configured on server' });
    }

    console.log('User message:', message);
    
    // Use the latest Gemini model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    console.log('Model initialized, sending request...');
    
    const result = await model.generateContent(message);
    
    console.log('Got response from API');

    const text = result.response.text();
    console.log('Response text:', text);
    
    res.json({ reply: text });

  } catch (error) {
    console.error('Full error object:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    // Return a default response instead of error to ensure chatbot always responds
    const defaultResponse = "I apologize for the technical difficulty. Please try rephrasing your question.";
    res.json({ reply: defaultResponse });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
