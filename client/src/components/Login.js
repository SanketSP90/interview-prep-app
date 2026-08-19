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
import LoginIcon from '@mui/icons-material/Login';
import api from '../api';
import AuthLayout from './AuthLayout';

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Enter both email and password');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        toast.success('Welcome back!');
        if (onLoginSuccess) onLoginSuccess();
        navigate(res.data.isAdmin ? '/admin' : '/dashboard');
      } else {
        toast.error(res.data.message || 'Login failed');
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
          <LoginIcon />
        </Box>
        <Typography variant="overline" sx={{ color: 'primary.main' }}>
          welcome back
        </Typography>
        <Typography variant="h5" sx={{ mb: 3 }}>
          Log in
        </Typography>
        <form onSubmit={handleSubmit} noValidate>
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
          <TextField
            fullWidth
            label="Password"
            type={showPassword ? 'text' : 'password'}
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
          <Box sx={{ textAlign: 'right', mt: 0.5 }}>
            <Box
              component={Link}
              to="/forgot-password"
              sx={{ color: 'text.secondary', fontSize: '0.82rem', textDecoration: 'none' }}
            >
              Forgot password?
            </Box>
          </Box>
          <Button
            variant="contained"
            type="submit"
            fullWidth
            disabled={loading}
            startIcon={!loading && <LoginIcon />}
            sx={{ mt: 2, py: 1.2 }}
          >
            {loading ? <CircularProgress size={22} sx={{ color: 'inherit' }} /> : 'Login'}
          </Button>
        </form>
        <Typography sx={{ mt: 2.5, color: 'text.secondary', fontSize: '0.9rem' }}>
          Need an account?{' '}
          <Box component={Link} to="/register" sx={{ color: 'primary.main' }}>
            Register
          </Box>
        </Typography>
      </Paper>
    </AuthLayout>
  );
}

export default Login;
