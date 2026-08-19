import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  TextField,
  Button,
  Typography,
  Box,
  Paper,
  InputAdornment,
  IconButton,
  CircularProgress,
  MenuItem,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import api from '../api';
import AuthLayout from './AuthLayout';
import { SECURITY_QUESTIONS } from '../data/securityQuestions';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Register() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const next = {};
    if (displayName.trim().length < 2) next.displayName = 'Enter a display name (2+ characters)';
    if (!EMAIL_RE.test(email)) next.email = 'Enter a valid email address';
    if (password.length < 6) next.password = 'Password must be at least 6 characters';
    if (!securityQuestion) next.securityQuestion = 'Choose a security question';
    if (securityAnswer.trim().length < 2) next.securityAnswer = 'Enter an answer (2+ characters)';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await api.post('/register', {
        displayName: displayName.trim(),
        email,
        password,
        securityQuestion,
        securityAnswer: securityAnswer.trim(),
      });
      if (res.data.success) {
        toast.success('Account created — you can log in now.');
        navigate('/login');
      } else {
        toast.error(res.data.message || 'Registration failed');
      }
    } catch (err) {
      toast.error('Could not reach the server. Is it running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Paper sx={{ p: 4 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(245,166,35,0.1)',
            border: '1px solid',
            borderColor: 'secondary.main',
            color: 'secondary.main',
            mb: 2,
          }}
        >
          <HowToRegIcon />
        </Box>
        <Typography variant="overline" sx={{ color: 'primary.main' }}>
          new account
        </Typography>
        <Typography variant="h5" sx={{ mb: 3 }}>
          Create your account
        </Typography>
        <form onSubmit={handleSubmit} noValidate>
          <TextField
            fullWidth
            label="Display name"
            margin="normal"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            error={!!errors.displayName}
            helperText={errors.displayName || 'This is what other users see on the leaderboard'}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            fullWidth
            label="Email"
            type="email"
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={!!errors.email}
            helperText={errors.email}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MailOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            fullWidth
            label="Password"
            type={showPassword ? 'text' : 'password'}
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={!!errors.password}
            helperText={errors.password || 'At least 6 characters'}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword((s) => !s)} edge="end" size="small">
                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            fullWidth
            label="Security question"
            margin="normal"
            value={securityQuestion}
            onChange={(e) => setSecurityQuestion(e.target.value)}
            error={!!errors.securityQuestion}
            helperText={errors.securityQuestion || "Used to reset your password if you forget it"}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <HelpOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
            }}
          >
            {SECURITY_QUESTIONS.map((q) => (
              <MenuItem key={q} value={q}>
                {q}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            label="Your answer"
            margin="normal"
            value={securityAnswer}
            onChange={(e) => setSecurityAnswer(e.target.value)}
            error={!!errors.securityAnswer}
            helperText={errors.securityAnswer || "Answers aren't case-sensitive"}
          />

          <Button
            variant="contained"
            type="submit"
            fullWidth
            disabled={loading}
            startIcon={!loading && <HowToRegIcon />}
            sx={{ mt: 3, py: 1.2 }}
          >
            {loading ? <CircularProgress size={22} sx={{ color: 'inherit' }} /> : 'Register'}
          </Button>
        </form>
        <Typography sx={{ mt: 2.5, color: 'text.secondary', fontSize: '0.9rem' }}>
          Already have an account?{' '}
          <Box component={Link} to="/login" sx={{ color: 'primary.main' }}>
            Log in
          </Box>
        </Typography>
      </Paper>
    </AuthLayout>
  );
}

export default Register;
