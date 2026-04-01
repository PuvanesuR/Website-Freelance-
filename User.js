const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // never returned in queries by default
    },
    role: {
      type: String,
      enum: ['freelancer', 'client'],
      required: true,
    },

    // ── Freelancer-specific fields ──────────────────────
    skills: [{ type: String, trim: true }],
    bio: { type: String, trim: true },
    hourlyRate: { type: Number },
    portfolio: [{ title: String, url: String }],

    // ── Client-specific fields ──────────────────────────
    company: { type: String, trim: true },
    website: { type: String, trim: true },

    // ── Shared ──────────────────────────────────────────
    avatar: { type: String },
    location: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password helper
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
