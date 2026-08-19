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
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import LockResetIcon from '@mui/icons-material/LockReset';
import api from '../api';
import AuthLayout from './AuthLayout';

function ForgotPassword() {
  const [step, setStep] = useState(1); // 1 = enter email, 2 = answer + new password
  const [email, setEmail] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFindAccount = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Enter your email first');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/forgot-password/question', { email: email.trim() });
      if (res.data.success) {
        setSecurityQuestion(res.data.securityQuestion);
        setStep(2);
      } else {
        toast.error(res.data.message || 'Account not found');
      }
    } catch (err) {
      toast.error('Could not reach the server. Is it running?');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (!securityAnswer.trim() || newPassword.length < 6) {
      toast.error('Answer the question and enter a password of at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/forgot-password/reset', {
        email: email.trim(),
        securityAnswer: securityAnswer.trim(),
        newPassword,
      });
      if (res.data.success) {
        toast.success('Password reset — you can log in now.');
        navigate('/login');
      } else {
        toast.error(res.data.message || 'Could not reset your password');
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
            bgcolor: 'rgba(79,216,196,0.1)',
            border: '1px solid',
            borderColor: 'primary.main',
            color: 'primary.main',
            mb: 2,
          }}
        >
          <LockResetIcon />
        </Box>
        <Typography variant="overline" sx={{ color: 'primary.main' }}>
          account recovery
        </Typography>
        <Typography variant="h5" sx={{ mb: 3 }}>
          Forgot your password?
        </Typography>

        {step === 1 && (
          <form onSubmit={handleFindAccount} noValidate>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 1 }}>
              Enter your account email — we'll show your security question next.
            </Typography>
            <TextField
              fullWidth
              label="Email"
              type="email"
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MailOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="contained"
              type="submit"
              fullWidth
              disabled={loading}
              sx={{ mt: 3, py: 1.2 }}
            >
              {loading ? <CircularProgress size={22} sx={{ color: 'inherit' }} /> : 'Continue'}
            </Button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleReset} noValidate>
            <Typography
              sx={{
                color: 'text.primary',
                fontSize: '0.92rem',
                mb: 2,
                p: 1.5,
                borderRadius: 1.5,
                bgcolor: 'rgba(79,216,196,0.06)',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              {securityQuestion}
            </Typography>
            <TextField
              fullWidth
              label="Your answer"
              margin="normal"
              value={securityAnswer}
              onChange={(e) => setSecurityAnswer(e.target.value)}
              helperText="Answers aren't case-sensitive"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <HelpOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="New password"
              type={showPassword ? 'text' : 'password'}
              margin="normal"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              helperText="At least 6 characters"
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
            <Button
              variant="contained"
              type="submit"
              fullWidth
              disabled={loading}
              startIcon={!loading && <LockResetIcon />}
              sx={{ mt: 3, py: 1.2 }}
            >
              {loading ? <CircularProgress size={22} sx={{ color: 'inherit' }} /> : 'Reset password'}
            </Button>
            <Button
              fullWidth
              size="small"
              onClick={() => setStep(1)}
              sx={{ mt: 1, color: 'text.secondary' }}
            >
              Use a different email
            </Button>
          </form>
        )}

        <Typography sx={{ mt: 2.5, color: 'text.secondary', fontSize: '0.9rem' }}>
          Remembered it after all?{' '}
          <Box component={Link} to="/login" sx={{ color: 'primary.main' }}>
            Back to login
          </Box>
        </Typography>
      </Paper>
    </AuthLayout>
  );
}

export default ForgotPassword;
