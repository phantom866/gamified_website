import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Anthropic from '@anthropic-ai/sdk';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Note: Ensure the API key is placed in .env file (ANTHROPIC_API_KEY)
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'dummy_key',
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, system, max_tokens, temperature } = req.body;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: max_tokens || 1024,
      temperature: temperature || 0.7,
      system: system,
      messages: messages,
    });

    res.json(response);
  } catch (error) {
    console.error('Claude API Error:', error);
    res.status(500).json({ error: 'Failed to generate response from AI' });
  }
});

app.post('/api/generate-roadmap', async (req, res) => {
  try {
    const { startup } = req.body;
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 2000,
      system: `You are a startup advisor. Generate a 6-month roadmap as a JSON array.
Each milestone object must have exactly these fields:
{ "id": string, "title": string, "description": string, "month": number (1-6), 
  "category": "Product"|"Growth"|"Finance"|"Team"|"Legal", 
  "completed": false, 
  "subtasks": [{ "id": string, "title": string, "completed": false }] }
Return ONLY the raw JSON array, no markdown, no explanation.`,
      messages: [{ role: 'user', content: `Generate a roadmap for this startup: ${JSON.stringify(startup)}` }]
    });
    const text = (response.content[0] as any).text;
    const roadmap = JSON.parse(text);
    res.json({ roadmap });
  } catch (error) {
    console.error('Roadmap generation error:', error);
    res.status(500).json({ error: 'Failed to generate roadmap' });
  }
});

app.post('/api/analyze-finances', async (req, res) => {
  try {
    const { finances, startup } = req.body;
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1000,
      system: `You are a startup CFO advisor. Analyze the finances and respond with ONLY a JSON object with these fields:
{ "healthScore": number (0-100), "assessment": string (2 sentences), 
  "risks": string[] (3 items), "recommendations": string[] (2 items) }
No markdown, no explanation, raw JSON only.`,
      messages: [{ role: 'user', content: `Startup: ${JSON.stringify(startup)}\nFinances: ${JSON.stringify(finances)}` }]
    });
    const text = (response.content[0] as any).text;
    const analysis = JSON.parse(text);
    res.json(analysis);
  } catch (error) {
    console.error('Finance analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze finances' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
