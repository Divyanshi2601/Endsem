import express from 'express';
import {
  addComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  updateComplaintAIReply,
  deleteComplaint,
  searchByLocation
} from '../controllers/complaintController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Public/Protected routes
router.post('/', protect, addComplaint);                          // POST /api/complaints (authenticated)
router.get('/', protect, getAllComplaints);                        // GET /api/complaints (authenticated)
router.get('/search', protect, searchByLocation);                 // GET /api/complaints/search?location= (authenticated)
router.get('/:id', protect, getComplaintById);                    // GET /api/complaints/:id (authenticated)

// Admin only routes
router.put('/:id', protect, adminOnly, updateComplaintStatus);   // PUT /api/complaints/:id
router.put('/:id/ai-reply', protect, adminOnly, updateComplaintAIReply); // PUT /api/complaints/:id/ai-reply
router.delete('/:id', protect, adminOnly, deleteComplaint);      // DELETE /api/complaints/:id

export default router;
