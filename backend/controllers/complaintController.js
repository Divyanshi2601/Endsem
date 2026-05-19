import Complaint from '../models/Complaint.js';

const stripAdminAnalysisFields = (complaint) => {
  const plain = complaint.toObject ? complaint.toObject() : complaint;
  const { aiPriority, aiDepartment, aiSummary, aiDetails, ...safeComplaint } = plain;
  return safeComplaint;
};

// @route POST /api/complaints
export const addComplaint = async (req, res) => {
  try {
    const { name, email, title, description, category, location } = req.body;

    if (!name || !email || !title || !description || !category || !location) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const complaint = await Complaint.create({ 
      userId: req.user._id,
      name, 
      email, 
      title, 
      description, 
      category, 
      location 
    });

    res.status(201).json({
      success: true,
      message: 'Complaint registered successfully',
      data: complaint
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/complaints
export const getAllComplaints = async (req, res) => {
  try {
    const { category, status, page = 1, limit = 10 } = req.query;
    const filter = {};

    // If user is not admin, only show their complaints
    if (req.user.role !== 'admin') {
      filter.userId = req.user._id;
    }

    if (category) filter.category = category;
    if (status) filter.status = status;

    const total = await Complaint.countDocuments(filter);
    const complaints = await Complaint.find(filter)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const data = req.user.role === 'admin'
      ? complaints
      : complaints.map(stripAdminAnalysisFields);

    res.json({
      success: true,
      count: data.length,
      total,
      pages: Math.ceil(total / limit),
      data
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/complaints/:id
export const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate('userId', 'name email role');
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    // Check if user owns this complaint or is admin
    if (req.user.role !== 'admin' && complaint.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this complaint' });
    }
    res.json({
      success: true,
      data: req.user.role === 'admin' ? complaint : stripAdminAnalysisFields(complaint)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/complaints/:id
export const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.json({ success: true, message: 'Status updated', data: complaint });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/complaints/:id/ai-reply
// Save or update only the AI response sent to the citizen
export const updateComplaintAIReply = async (req, res) => {
  try {
    const { aiResponse } = req.body;

    if (!aiResponse || !aiResponse.trim()) {
      return res.status(400).json({ success: false, message: 'AI reply is required' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { aiResponse: aiResponse.trim() },
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.json({ success: true, message: 'AI reply saved', data: complaint });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route DELETE /api/complaints/:id
export const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    res.json({ success: true, message: 'Complaint deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/complaints/search?location=Ghaziabad
export const searchByLocation = async (req, res) => {
  try {
    const { location } = req.query;
    if (!location) {
      return res.status(400).json({ success: false, message: 'Location query is required' });
    }

    const filter = {
      location: { $regex: location, $options: 'i' }
    };

    // If user is not admin, only show their complaints
    if (req.user.role !== 'admin') {
      filter.userId = req.user._id;
    }

    const complaints = await Complaint.find(filter)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    const data = req.user.role === 'admin'
      ? complaints
      : complaints.map(stripAdminAnalysisFields);

    res.json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
