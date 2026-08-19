const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  displayName: { type: String, default: '' },
  isAdmin: { type: Boolean, default: false },
  securityQuestion: { type: String, default: '' },
  securityAnswer: { type: String, default: '' }, // stored hashed, same as password
  quizResults: [
    {
      score: Number,
      total: Number,
      category: String,
      categoryName: String,
      mode: String,
      flagged: { type: Boolean, default: false },
      violations: { type: Number, default: 0 },
      date: { type: Date, default: Date.now }
    }
  ],
notes: [
  {
    title: String,
    content: String,
    date: { type: Date, default: Date.now }
  }
]
});

// Normalize + hash password and security answer before saving.
// Security answers are normalized (trim + lowercase) first so "Bruno"
// and "bruno " both match on verification.
userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  if (this.isModified('securityAnswer') && this.securityAnswer) {
    const normalized = this.securityAnswer.trim().toLowerCase();
    const salt = await bcrypt.genSalt(10);
    this.securityAnswer = await bcrypt.hash(normalized, salt);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Compare a submitted security answer against the stored hash
userSchema.methods.compareSecurityAnswer = async function (candidateAnswer) {
  if (!this.securityAnswer || !candidateAnswer) return false;
  const normalized = candidateAnswer.trim().toLowerCase();
  return bcrypt.compare(normalized, this.securityAnswer);
};

module.exports = mongoose.model('User', userSchema);
