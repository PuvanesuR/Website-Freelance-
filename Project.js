const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rate:       { type: String, required: true },    // e.g. "$80/hr" or "$2,500 fixed"
    timeline:   { type: String, required: true },    // e.g. "2 weeks"
    message:    { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      required: true,
      enum: ['Web Design', 'Development', 'Content', 'Design', 'AI', 'Marketing', 'Data', 'Video'],
    },
    skills: [{ type: String, trim: true }],
    budget: {
      type: String,
      required: true, // e.g. "$2,000–$5,000" or "$1,500/month"
    },
    timeline: { type: String },
    urgency: {
      type: String,
      enum: ['open', 'urgent', 'retainer'],
      default: 'open',
    },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'completed', 'closed'],
      default: 'open',
    },

    // Who posted it
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Embedded bids
    bids: [bidSchema],
  },
  { timestamps: true }
);

// Virtual for bid count
projectSchema.virtual('bidCount').get(function () {
  return this.bids.length;
});

projectSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Project', projectSchema);
