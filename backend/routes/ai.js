import express from 'express';
import { analyzeComplaint, suggestAnalysis, getComplaintAnalysis } from '../controllers/aiController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// All AI routes require authentication
router.post('/analyze', protect, adminOnly, analyzeComplaint); // POST /api/ai/analyze - Analyze and save (admin only)
router.post('/suggest', protect, suggestAnalysis);             // POST /api/ai/suggest - Get suggestion without saving
router.get('/complaint/:complaintId', protect, adminOnly, getComplaintAnalysis);  // GET /api/ai/complaint/:id - View analysis (admin only)

export default router;
