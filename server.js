const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const User = require('./models/User'); // our integrated User model

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// Middleware to protect routes
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ success: false, message: "No token provided" });

  const token = authHeader.split(' ')[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ success: false, message: "Invalid or expired token" });
    req.userId = decoded.id;
    next();
  });
}

// Middleware to restrict routes to admin accounts only.
// Always checks the DB (never trusts the client) so a normal user
// can never spoof their way into admin routes.
async function adminMiddleware(req, res, next) {
  try {
    const user = await User.findById(req.userId).select('isAdmin');
    if (!user || !user.isAdmin) {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: "Error verifying admin access" });
  }
}

// Simple health check, handy for confirming the API is reachable
app.get('/health', (req, res) => {
  res.json({ success: true, status: 'ok' });
});

// Register route
app.post('/register', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const { password } = req.body;
    const displayName = (req.body.displayName || '').trim();
    const securityQuestion = (req.body.securityQuestion || '').trim();
    const securityAnswer = (req.body.securityAnswer || '').trim();

    if (!email || !password) {
      return res.json({ success: false, message: "Email and password are required" });
    }
    if (!displayName) {
      return res.json({ success: false, message: "Display name is required" });
    }
    if (!securityQuestion || !securityAnswer) {
      return res.json({ success: false, message: "A security question and answer are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: "User already exists" });
    }

    // isAdmin is intentionally never read from the request body — admin
    // accounts are only created via scripts/seedAdmin.js.
    const newUser = new User({ email, password, displayName, securityQuestion, securityAnswer });
    await newUser.save();

    res.json({ success: true, message: "User registered successfully!" });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// Add a new note
app.post('/add-note', authMiddleware, async (req, res) => {
  try {
    const { title, content } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.json({ success: false, message: "User not found" });

    user.notes.push({ title, content });
    await user.save();

    // ✅ Return updated notes
    res.json({ success: true, message: "Note added!", notes: user.notes });
  } catch (err) {
    res.json({ success: false, message: "Error adding note", error: err.message });
  }
});

// Get all notes
app.get('/notes', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('notes');
    res.json({ success: true, notes: user.notes });
  } catch (err) {
    res.json({ success: false, message: "Error fetching notes" });
  }
});

// Edit a note
app.put('/edit-note/:noteId', authMiddleware, async (req, res) => {
  try {
    const { title, content } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.json({ success: false, message: "User not found" });

    const note = user.notes.id(req.params.noteId);
    if (!note) return res.json({ success: false, message: "Note not found" });

    // Update fields
    note.title = title || note.title;
    note.content = content || note.content;
    note.date = Date.now();

    await user.save();
    res.json({ success: true, message: "Note updated!", notes: user.notes });
  } catch (err) {
    res.json({ success: false, message: "Error editing note", error: err.message });
  }
});


// Delete a note
app.delete('/delete-note/:noteId', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.json({ success: false, message: "User not found" });

    // Filter out the note to delete
    user.notes = user.notes.filter(note => note._id.toString() !== req.params.noteId);
    await user.save();

    res.json({ success: true, message: "Note deleted!", notes: user.notes });
  } catch (err) {
    res.json({ success: false, message: "Error deleting note", error: err.message });
  }
});


// Login route with JWT
app.post('/login', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const { password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ success: true, message: "Login successful!", token, isAdmin: user.isAdmin });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// Step 1 of self-service password reset: look up the account's security
// question by email. Does not reveal the answer or anything else.
app.post('/forgot-password/question', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user || !user.securityQuestion) {
      return res.json({ success: false, message: "No account with a security question found for that email" });
    }

    res.json({ success: true, securityQuestion: user.securityQuestion });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// Step 2: verify the security answer and set a new password.
app.post('/forgot-password/reset', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const { securityAnswer, newPassword } = req.body;

    if (!email || !securityAnswer || !newPassword) {
      return res.json({ success: false, message: "Email, security answer, and new password are required" });
    }
    if (newPassword.length < 6) {
      return res.json({ success: false, message: "New password must be at least 6 characters" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "Account not found" });
    }

    const isMatch = await user.compareSecurityAnswer(securityAnswer);
    if (!isMatch) {
      return res.json({ success: false, message: "That answer doesn't match our records" });
    }

    user.password = newPassword; // pre-save hook re-hashes this
    await user.save();

    res.json({ success: true, message: "Password reset successfully. You can log in now." });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// Protected profile route
app.get('/profile', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId).select('-password');
  res.json({ success: true, user });
});

// Save quiz result route
app.post('/quiz-result', authMiddleware, async (req, res) => {
  try {
    const { score, total, category, categoryName, mode, flagged, violations } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.json({ success: false, message: "User not found" });

    user.quizResults.push({
      score,
      total,
      category,
      categoryName,
      mode,
      flagged: !!flagged,
      violations: violations || 0,
    });
    await user.save();

    res.json({ success: true, message: "Quiz result saved!", quizResults: user.quizResults });
  } catch (err) {
    res.json({ success: false, message: "Error saving quiz result", error: err.message });
  }
});


// Public leaderboard — best score per category across all users.
// Identified by displayName only; never exposes emails or other users' data.
app.get('/leaderboard', authMiddleware, async (req, res) => {
  try {
    const users = await User.find().select('displayName quizResults');
    const bestByCategory = {}; // { categoryName: [{ displayName, best, attempts }] }

    users.forEach((u) => {
      const name = u.displayName || 'Anonymous';
      const perCategoryBest = {};
      (u.quizResults || []).forEach((r) => {
        if (!r.categoryName || !r.total || r.flagged) return;
        const pct = Math.round((r.score / r.total) * 100);
        if (!perCategoryBest[r.categoryName] || pct > perCategoryBest[r.categoryName]) {
          perCategoryBest[r.categoryName] = pct;
        }
      });
      Object.entries(perCategoryBest).forEach(([cat, best]) => {
        if (!bestByCategory[cat]) bestByCategory[cat] = [];
        bestByCategory[cat].push({ displayName: name, best });
      });
    });

    Object.keys(bestByCategory).forEach((cat) => {
      bestByCategory[cat].sort((a, b) => b.best - a.best);
      bestByCategory[cat] = bestByCategory[cat].slice(0, 10); // top 10 per category
    });

    res.json({ success: true, leaderboard: bestByCategory });
  } catch (err) {
    res.json({ success: false, message: "Error building leaderboard", error: err.message });
  }
});

// Admin panel — score-only performance summary for every user. Admin-only.
// Deliberately excludes quiz-by-quiz/category detail and notes content —
// this is a professional scores overview, not a quiz browser.
app.get('/admin/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    const summary = users.map((u) => {
      const validQuizzes = (u.quizResults || []).filter((r) => !r.flagged);
      const scores = validQuizzes.map((r) => (r.total ? (r.score / r.total) * 100 : 0));
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      const best = scores.length ? Math.round(Math.max(...scores)) : 0;
      const flaggedCount = (u.quizResults || []).filter((r) => r.flagged).length;
      return {
        id: u._id,
        email: u.email,
        displayName: u.displayName,
        isAdmin: u.isAdmin,
        avgScore: avg,
        bestScore: best,
        flaggedAttempts: flaggedCount,
      };
    });
    res.json({ success: true, users: summary });
  } catch (err) {
    res.json({ success: false, message: "Error loading admin data", error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
