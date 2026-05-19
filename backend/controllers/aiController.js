import axios from 'axios';
import Complaint from '../models/Complaint.js';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';

const buildOpenRouterHeaders = () => ({
  Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
  'Content-Type': 'application/json',
  'HTTP-Referer': process.env.OPENROUTER_REFERER || 'http://localhost:5173',
  'X-OpenRouter-Title': process.env.OPENROUTER_TITLE || 'Complaint Management System'
});

const callOpenRouter = async (prompt) => {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey || apiKey === 'your-openrouter-api-key-here') {
    const error = new Error('OPENROUTER_API_KEY is not configured. Add a real OpenRouter key to backend/.env and restart the server.');
    error.status = 500;
    throw error;
  }

  return axios.post(OPENROUTER_URL, {
    model: OPENROUTER_MODEL,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1000,
    temperature: 0.2
  }, {
    headers: buildOpenRouterHeaders()
  });
};

const generateAnalysisPrompt = (title, description, category) => {
  return `You are an AI assistant for a government complaint management system. Your task is to analyze citizen complaints and provide structured recommendations for priority classification, department routing, and automated responses.

Analyze this complaint carefully and respond ONLY in valid JSON format (no markdown, no extra text):

Complaint Title: ${title}
Complaint Description: ${description}
Category: ${category}

Respond with exactly this JSON structure:
{
  "priority": "Low|Medium|High|Critical",
  "priority_reason": "Brief explanation of why this priority level was assigned",
  "department": "exact department name",
  "department_reasoning": "Why this department should handle it",
  "summary": "2-3 sentence professional summary of the complaint",
  "autoResponse": "professional, empathetic response message to the citizen (3-4 sentences, acknowledging their concern and providing next steps)",
  "estimated_resolution_time": "time frame for resolution (e.g., 5-7 business days)",
  "action_items": ["action 1", "action 2", "action 3"]
}

Priority Classification Rules:
- Critical: life-threatening situations, flooding, complete electricity failure, serious accidents, public health hazards
- High: major service disruptions affecting many people, major infrastructure damage, significant inconvenience
- Medium: moderate issues affecting specific areas, partial service disruption, moderate inconvenience
- Low: minor cosmetic issues, single-user complaints, non-urgent maintenance

Department Routing Rules:
- Water Supply Issue → "Water Supply & Sanitation Department"
- Electricity/Power Issue → "Electricity & Power Department"  
- Road/Street Issue → "Public Works Department (PWD)"
- Garbage/Waste Issue → "Municipal Sanitation Department"
- Sanitation/Hygiene Issue → "Municipal Sanitation Department"
- General/Other → "General Administration Department"
- Pollution Issue → "Environmental Protection Department"
- Traffic/Transport → "Traffic & Transport Department"`;
};

// @route POST /api/ai/analyze
// Analyze complaint and save results to database
export const analyzeComplaint = async (req, res) => {
  try {
    const { complaintId, title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ 
        success: false, 
        message: 'title, description, and category are required' 
      });
    }

    const prompt = generateAnalysisPrompt(title, description, category);

    const response = await callOpenRouter(prompt);

    const rawText = response.data.choices[0].message.content.trim();
    let aiResult;

    try {
      aiResult = JSON.parse(rawText);
    } catch {
      console.error('AI JSON Parse Error:', rawText);
      return res.status(500).json({ 
        success: false, 
        message: 'AI returned invalid JSON', 
        raw: rawText 
      });
    }

    // If complaintId provided, save AI results to database
    if (complaintId) {
      await Complaint.findByIdAndUpdate(complaintId, {
        aiPriority: aiResult.priority,
        aiDepartment: aiResult.department,
        aiSummary: aiResult.summary,
        aiResponse: aiResult.autoResponse,
        aiDetails: {
          priority_reason: aiResult.priority_reason,
          department_reasoning: aiResult.department_reasoning,
          estimated_resolution_time: aiResult.estimated_resolution_time,
          action_items: aiResult.action_items
        }
      });
    }

    res.json({
      success: true,
      message: 'AI analysis complete',
      data: aiResult
    });
  } catch (err) {
    const upstreamMessage = err.response?.data?.error?.message || err.response?.data?.message;
    console.error('AI Analysis Error:', upstreamMessage || err.message, err.response?.data || '');
    res.status(err.status || err.response?.status || 500).json({
      success: false,
      message: upstreamMessage || err.message || 'OpenRouter request failed',
      details: err.response?.data || undefined
    });
  }
};

// @route POST /api/ai/suggest
// Get AI suggestions without saving (for preview before submission)
export const suggestAnalysis = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ 
        success: false, 
        message: 'title, description, and category are required' 
      });
    }

    const prompt = generateAnalysisPrompt(title, description, category);

    const response = await callOpenRouter(prompt);

    const rawText = response.data.choices[0].message.content.trim();
    let aiResult;

    try {
      aiResult = JSON.parse(rawText);
    } catch {
      console.error('AI JSON Parse Error:', rawText);
      return res.status(500).json({ 
        success: false, 
        message: 'AI returned invalid JSON', 
        raw: rawText 
      });
    }

    res.json({
      success: true,
      message: 'AI suggestion generated',
      data: aiResult
    });
  } catch (err) {
    const upstreamMessage = err.response?.data?.error?.message || err.response?.data?.message;
    console.error('AI Suggestion Error:', upstreamMessage || err.message, err.response?.data || '');
    res.status(err.status || err.response?.status || 500).json({
      success: false,
      message: upstreamMessage || err.message || 'OpenRouter request failed',
      details: err.response?.data || undefined
    });
  }
};

// @route GET /api/ai/complaint/:complaintId
// Get AI analysis for a specific complaint (for both user and admin viewing)
export const getComplaintAnalysis = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.complaintId).populate('userId', 'name email');

    if (!complaint) {
      return res.status(404).json({ 
        success: false, 
        message: 'Complaint not found' 
      });
    }

    // Authorization: user can see their own, admin can see all
    if (req.user.role !== 'admin' && complaint.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to view this analysis' 
      });
    }

    if (!complaint.aiPriority) {
      return res.status(404).json({ 
        success: false, 
        message: 'AI analysis not yet available for this complaint' 
      });
    }

    res.json({
      success: true,
      data: {
        priority: complaint.aiPriority,
        department: complaint.aiDepartment,
        summary: complaint.aiSummary,
        autoResponse: complaint.aiResponse,
        details: complaint.aiDetails || {}
      }
    });
  } catch (err) {
    console.error('Get Analysis Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
