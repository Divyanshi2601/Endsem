import mongoose from 'mongoose';

const ComplaintSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  title: {
    type: String,
    required: [true, 'Complaint title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Water Supply', 'Electricity', 'Roads', 'Garbage', 'Sanitation', 'Other']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
    default: 'Pending'
  },
  // AI-generated fields
  aiPriority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: null
  },
  aiDepartment: {
    type: String,
    default: null
  },
  aiSummary: {
    type: String,
    default: null
  },
  aiResponse: {
    type: String,
    default: null
  },
  aiDetails: {
    priority_reason: {
      type: String,
      default: null
    },
    department_reasoning: {
      type: String,
      default: null
    },
    estimated_resolution_time: {
      type: String,
      default: null
    },
    action_items: [{
      type: String
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Complaint', ComplaintSchema);
